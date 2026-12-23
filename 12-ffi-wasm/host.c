#include <stdint.h>
#include <stdio.h>

extern uint32_t lesson(uint32_t input);

int main(void) {
    uint32_t result = lesson(7);
    printf("%u\n", result);
    return result == 22 ? 0 : 1;
}
