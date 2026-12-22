#include <stdint.h>
#include <string.h>
#include <emscripten/emscripten.h>
#include <pocketsphinx.h>

static ps_decoder_t *recognizer;
EMSCRIPTEN_KEEPALIVE int init_decoder(void) {
    if (recognizer != NULL) return 1;
    ps_config_t *options = ps_config_init(NULL);
    if (!options) return 0;
    ps_config_set_str(options, "hmm", "/models/en-us");
    ps_config_set_str(options, "dict", "/models/dict.txt");
    ps_config_set_str(options, "lm", "/models/general.lm");
    ps_config_set_float(options, "samprate", 16000);
    ps_config_set_str(options, "loglevel", "FATAL");
    recognizer = ps_init(options);
    ps_config_free(options);
    return recognizer != NULL;
}
EMSCRIPTEN_KEEPALIVE int restart_frontend(void) {
    return recognizer && ps_reinit_feat(recognizer, NULL) == 0;
}
/* Only enum outcomes cross the Wasm boundary; never expose the hypothesis. */
EMSCRIPTEN_KEEPALIVE int check_audio(const int16_t *pcm, int count) {
    if (!recognizer || !pcm || count < 9600 || count > 89600) return -1;
    if (ps_start_utt(recognizer) != 0) return -1;
    int read = ps_process_raw(recognizer, pcm, count, 0, 1);
    const int done = ps_end_utt(recognizer);
    if (read < 0 || done != 0) return -1;
    const char *text = ps_get_hyp(recognizer, NULL);
    if (!text) return 0;
    if (strcmp(text, "the dog is running") == 0) return 1;
    if (strcmp(text, "the dog is jumping") == 0) return 2;
    return 0;
}
