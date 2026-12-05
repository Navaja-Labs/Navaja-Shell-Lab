cmake_minimum_required(VERSION 3.20)
project(NavajaShellLab VERSION 0.1.0 LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

option(NAVAJA_BUILD_TESTS "Build native engine tests" ON)
set(NAVAJA_WASM_OUTPUT_DIR "${CMAKE_BINARY_DIR}/wasm" CACHE PATH
    "Output directory for the browser WebAssembly module")

add_library(navaja_shell STATIC
    engine/src/shell.cpp
    engine/src/filesystem.cpp
)
target_include_directories(navaja_shell PUBLIC engine/include)
target_compile_options(navaja_shell PRIVATE
    $<$<CXX_COMPILER_ID:GNU,Clang>:-Wall;-Wextra;-Wpedantic;-Wconversion>
)

if(EMSCRIPTEN)
    set(NAVAJA_BUILD_TESTS OFF CACHE BOOL "Native tests are unavailable in WASM builds" FORCE)
    add_executable(navaja_shell_wasm engine/src/wasm_bindings.cpp)
    target_link_libraries(navaja_shell_wasm PRIVATE navaja_shell)
    target_link_options(navaja_shell_wasm PRIVATE
        --bind
        -Oz
        -flto
        -sMODULARIZE=1
        -sEXPORT_ES6=1
        -sEXPORT_NAME=createNavajaModule
        -sENVIRONMENT=web
        -sFILESYSTEM=0
        -sMALLOC=emmalloc
        -sINITIAL_MEMORY=16777216
        -sMAXIMUM_MEMORY=67108864
        -sALLOW_MEMORY_GROWTH=1
        -sSTACK_SIZE=1048576
        -sASSERTIONS=0
    )
    set_target_properties(navaja_shell_wasm PROPERTIES
        OUTPUT_NAME "navaja_shell"
        SUFFIX ".js"
        RUNTIME_OUTPUT_DIRECTORY "${NAVAJA_WASM_OUTPUT_DIR}"
    )
endif()

include(CTest)
if(BUILD_TESTING AND NAVAJA_BUILD_TESTS AND NOT EMSCRIPTEN)
    add_executable(navaja_shell_tests tests/test_shell.cpp)
    target_link_libraries(navaja_shell_tests PRIVATE navaja_shell)
    add_test(NAME shell_core COMMAND navaja_shell_tests)
endif()
