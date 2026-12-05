cmake_minimum_required(VERSION 3.20)
project(NavajaShellLab VERSION 0.1.0 LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

add_library(navaja_shell
    engine/src/shell.cpp
    engine/src/filesystem.cpp
)
target_include_directories(navaja_shell PUBLIC engine/include)
target_compile_options(navaja_shell PRIVATE
    $<$<CXX_COMPILER_ID:GNU,Clang>:-Wall;-Wextra;-Wpedantic;-Wconversion>
)

if(EMSCRIPTEN)
    add_executable(navaja_shell_wasm engine/src/wasm_bindings.cpp)
    target_link_libraries(navaja_shell_wasm PRIVATE navaja_shell)
    target_link_options(navaja_shell_wasm PRIVATE
        --bind
        -sMODULARIZE=1
        -sEXPORT_ES6=1
        -sENVIRONMENT=web
        -sALLOW_MEMORY_GROWTH=1
    )
    set_target_properties(navaja_shell_wasm PROPERTIES
        OUTPUT_NAME "navaja_shell"
        SUFFIX ".js"
    )
endif()

include(CTest)
if(BUILD_TESTING AND NOT EMSCRIPTEN)
    add_executable(navaja_shell_tests tests/test_shell.cpp)
    target_link_libraries(navaja_shell_tests PRIVATE navaja_shell)
    add_test(NAME shell_core COMMAND navaja_shell_tests)
endif()
