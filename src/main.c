
#include <stdio.h>
#include <stdint.h>
#include <stdbool.h>
#include <inttypes.h>

#include "freertos/FreeRTOS.h"
#include "freertos/task.h"

#include "esp_err.h"
#include "driver/touch_sens.h"

// Liczba elektrod
#define TOUCH_COUNT 6

// Prog z poprzedniego, dzialajacego programu
#define TOUCH_THRESHOLD 500

// Odczyt co 200 ms
#define SAMPLE_PERIOD_MS 200

// Kolejnosc:
// GPIO4  -> lewo
// GPIO13 -> prawo
// GPIO14 -> gora
// GPIO27 -> dol
// GPIO32 -> zamknij chwytak
// GPIO33 -> otworz chwytak

// Numery kanalow dotykowych ESP32,
// a nie numery GPIO!
static const int touch_channels[TOUCH_COUNT] = {
    0, 4, 6, 7, 9, 8
};

// Uchwyty szesciu kanalow
static touch_channel_handle_t handles[TOUCH_COUNT];

// Stany elektrod
static bool touched[TOUCH_COUNT] = {false};

// Surowe wartosci pomiarowe
static uint32_t values[TOUCH_COUNT] = {0};


// Odczyt jednego kanalu
static uint32_t read_touch(int index)
{
    uint32_t value[1] = {0};

    esp_err_t err = touch_channel_read_data(
        handles[index],
        TOUCH_CHAN_DATA_TYPE_SMOOTH,
        value
    );

    if (err != ESP_OK)
    {
        printf(
            "Blad odczytu kanalu %d: %s\n",
            touch_channels[index],
            esp_err_to_name(err)
        );

        return UINT32_MAX;
    }

    return value[0];
}


void app_main(void)
{
    printf("\n");
    printf("============================\n");
    printf(" TouchBot - 6 elektrod ESP32\n");
    printf("============================\n");

    printf("GPIO4  -> LEWO\n");
    printf("GPIO13 -> PRAWO\n");
    printf("GPIO14 -> GORA\n");
    printf("GPIO27 -> DOL\n");
    printf("GPIO32 -> ZAMKNIJ\n");
    printf("GPIO33 -> OTWORZ\n\n");

    // -------------------------------------
    // 1. Konfiguracja probkowania
    // -------------------------------------

    touch_sensor_sample_config_t sample_cfg[1] = {
        TOUCH_SENSOR_V1_DEFAULT_SAMPLE_CONFIG(
            5.0,
            TOUCH_VOLT_LIM_L_0V5,
            TOUCH_VOLT_LIM_H_1V7
        )
    };

    // -------------------------------------
    // 2. Konfiguracja kontrolera
    // -------------------------------------

    touch_sensor_config_t sensor_cfg =
        TOUCH_SENSOR_DEFAULT_BASIC_CONFIG(
            1,
            sample_cfg
        );

    touch_sensor_handle_t sensor = NULL;

    ESP_ERROR_CHECK(
        touch_sensor_new_controller(
            &sensor_cfg,
            &sensor
        )
    );

    // -------------------------------------
    // 3. Konfiguracja szesciu kanalow
    // -------------------------------------

    touch_channel_config_t channel_cfg = {
        .abs_active_thresh = {1000},
        .charge_speed = TOUCH_CHARGE_SPEED_7,
        .init_charge_volt =
            TOUCH_INIT_CHARGE_VOLT_DEFAULT,
        .group = TOUCH_CHAN_TRIG_GROUP_BOTH
    };

    for (int i = 0; i < TOUCH_COUNT; i++)
    {
        ESP_ERROR_CHECK(
            touch_sensor_new_channel(
                sensor,
                touch_channels[i],
                &channel_cfg,
                &handles[i]
            )
        );

        printf(
            "Utworzono kanal T%d\n",
            touch_channels[i]
        );
    }

    // -------------------------------------
    // 4. Konfiguracja filtra
    // -------------------------------------

    touch_sensor_filter_config_t filter_cfg =
        TOUCH_SENSOR_DEFAULT_FILTER_CONFIG();

    ESP_ERROR_CHECK(
        touch_sensor_config_filter(
            sensor,
            &filter_cfg
        )
    );

    // -------------------------------------
    // 5. Wlaczenie czujnika
    // -------------------------------------

    ESP_ERROR_CHECK(
        touch_sensor_enable(sensor)
    );

    // Pierwsze skanowania stabilizujace
    for (int i = 0; i < 3; i++)
    {
        ESP_ERROR_CHECK(
            touch_sensor_trigger_oneshot_scanning(
                sensor,
                2000
            )
        );
    }

    // -------------------------------------
    // 6. Ciagle skanowanie
    // -------------------------------------

    ESP_ERROR_CHECK(
        touch_sensor_start_continuous_scanning(
            sensor
        )
    );

    vTaskDelay(pdMS_TO_TICKS(300));

    printf("\nCzujniki uruchomione!\n");
    printf("Prog dotyku: %d\n", TOUCH_THRESHOLD);
    printf("Dotykaj kolejno elektrod.\n\n");

    // -------------------------------------
    // 7. Petla pomiarowa
    // -------------------------------------

    while (1)
    {
        // Odczyt wszystkich szesciu elektrod
        for (int i = 0; i < TOUCH_COUNT; i++)
        {
            values[i] = read_touch(i);

            if (values[i] == UINT32_MAX)
            {
                touched[i] = false;
            }
            else
            {
                touched[i] =
                    values[i] < TOUCH_THRESHOLD;
            }
        }

        // Diagnostyka surowych wartosci
        printf(
            "RAW: %" PRIu32 ", %" PRIu32
            ", %" PRIu32 ", %" PRIu32
            ", %" PRIu32 ", %" PRIu32 "\n",
            values[0],
            values[1],
            values[2],
            values[3],
            values[4],
            values[5]
        );

        // Ramka dla programu Python
        // Kolejnosc:
        // lewo, prawo, gora, dol, zamknij, otworz
        printf(
            "T,%d,%d,%d,%d,%d,%d\n",
            (int)touched[0],
            (int)touched[1],
            (int)touched[2],
            (int)touched[3],
            (int)touched[4],
            (int)touched[5]
        );

        vTaskDelay(
            pdMS_TO_TICKS(SAMPLE_PERIOD_MS)
        );
    }
}
