#include "navaja/shell.hpp"

#include <emscripten/bind.h>

EMSCRIPTEN_BINDINGS(navaja_shell_lab) {
    emscripten::value_object<navaja::CommandResult>("CommandResult")
        .field("output", &navaja::CommandResult::output)
        .field("success", &navaja::CommandResult::success)
        .field("clear_screen", &navaja::CommandResult::clear_screen);

    emscripten::class_<navaja::Shell>("Shell")
        .constructor<>()
        .function("execute", &navaja::Shell::execute)
        .function("prompt", &navaja::Shell::prompt);
}
