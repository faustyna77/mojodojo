
import time
from pathlib import Path

import mujoco
import mujoco.viewer
import serial

# Polaczenie ESP32
PORT = "/dev/cu.usbserial-110"
BAUDRATE = 115200
TIMEOUT = 0.6

# Predkosci sterowania
JOINT_SPEED = 0.35       # rad/s
GRIPPER_SPEED = 120.0    # jednostek sterowania/s

ROOT = Path(__file__).resolve().parents[1]
MODEL_PATH = (
    ROOT / "mujoco_menagerie"
    / "franka_emika_panda" / "scene.xml"
)


def parse_frame(line):
    """Odczytaj 6 stanow elektrod z ramki T,..."""
    parts = line.strip().split(",")

    if len(parts) != 7 or parts[0] != "T":
        return None

    try:
        states = [int(x) for x in parts[1:]]
    except ValueError:
        return None

    if any(x not in (0, 1) for x in states):
        return None

    return states


def get_actuator(model, name):
    actuator_id = mujoco.mj_name2id(
        model,
        mujoco.mjtObj.mjOBJ_ACTUATOR,
        name
    )

    if actuator_id < 0:
        raise RuntimeError(
            f"Nie znaleziono aktuatora: {name}"
        )

    return actuator_id


def clamp_target(model, actuator_id, value):
    low, high = model.actuator_ctrlrange[actuator_id]
    return max(float(low), min(float(high), value))


def main():
    print("Uruchamianie TouchBot...")

    model = mujoco.MjModel.from_xml_path(
        str(MODEL_PATH)
    )
    data = mujoco.MjData(model)

    home_id = mujoco.mj_name2id(
        model,
        mujoco.mjtObj.mjOBJ_KEY,
        "home"
    )

    if home_id >= 0:
        mujoco.mj_resetDataKeyframe(
            model, data, home_id
        )
    else:
        mujoco.mj_resetData(model, data)

    mujoco.mj_forward(model, data)

    joint1_id = get_actuator(model, "actuator1")
    joint2_id = get_actuator(model, "actuator2")
    gripper_id = get_actuator(model, "actuator8")

    target1 = float(data.ctrl[joint1_id])
    target2 = float(data.ctrl[joint2_id])
    target_gripper = float(data.ctrl[gripper_id])

    states = [0] * 6
    last_frame = time.monotonic()
    last_log = 0.0
    buffer = bytearray()

    print("Laczenie z ESP32:", PORT)

    with serial.Serial(
        PORT, BAUDRATE, timeout=0
    ) as esp:

        # Otwarcie portu moze zresetowac ESP32.
        # Poczekaj na ponowna kalibracje.
        time.sleep(3)
        esp.reset_input_buffer()

        print("ESP32 polaczone!")
        print("Sterowanie szescioma elektrodami.")

        with mujoco.viewer.launch_passive(
            model, data
        ) as viewer:

            previous = time.monotonic()

            while viewer.is_running():
                now = time.monotonic()
                dt = min(now - previous, 0.05)
                previous = now

                # Odbieranie danych z UART
                waiting = esp.in_waiting

                if waiting:
                    buffer.extend(esp.read(waiting))

                    if len(buffer) > 4096:
                        buffer = buffer[-4096:]

                    while b"\n" in buffer:
                        raw, _, remaining = buffer.partition(
                            b"\n"
                        )
                        buffer = bytearray(remaining)

                        line = raw.decode(
                            "utf-8",
                            errors="ignore"
                        ).strip()

                        parsed = parse_frame(line)

                        if parsed is not None:
                            states = parsed
                            last_frame = time.monotonic()

                # Brak ramek = brak nowych polecen ruchu
                if now - last_frame > TIMEOUT:
                    states = [0] * 6

                left, right, up, down, close, open_ = states

                # Przeciwnie skierowane polecenia
                # wzajemnie sie znosza
                base_dir = left - right
                arm_dir = up - down
                grip_dir = open_ - close

                # Aktualizacja pozycji zadanych
                target1 += base_dir * JOINT_SPEED * dt
                target2 += arm_dir * JOINT_SPEED * dt
                target_gripper += (
                    grip_dir * GRIPPER_SPEED * dt
                )

                # Ograniczenia aktuatorow
                target1 = clamp_target(
                    model, joint1_id, target1
                )
                target2 = clamp_target(
                    model, joint2_id, target2
                )
                target_gripper = clamp_target(
                    model, gripper_id, target_gripper
                )

                # Przekazanie sterowania do MuJoCo
                data.ctrl[joint1_id] = target1
                data.ctrl[joint2_id] = target2
                data.ctrl[gripper_id] = target_gripper

                # Kilka krokow fizyki na aktualizacje
                steps = max(
                    1,
                    round(0.01 / model.opt.timestep)
                )

                for _ in range(steps):
                    mujoco.mj_step(model, data)

                viewer.sync()

                if now - last_log > 0.5:
                    print(
                        f"Elektrody: {states} | "
                        f"J1={target1:.2f} | "
                        f"J2={target2:.2f} | "
                        f"Chwytak={target_gripper:.1f}"
                    )
                    last_log = now

                time.sleep(0.01)


if __name__ == "__main__":
    try:
        main()
    except serial.SerialException as exc:
        print("Blad komunikacji USB:", exc)
    except KeyboardInterrupt:
        print("TouchBot zatrzymany.")
