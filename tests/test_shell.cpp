#include "navaja/shell.hpp"

#include <cstdlib>
#include <iostream>
#include <string>

namespace {
void expect(bool condition, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << message << '\n';
        std::exit(EXIT_FAILURE);
    }
}
}

int main() {
    navaja::Shell shell;
    expect(shell.execute("pwd").output == "/home/student\n", "initial working directory");
    expect(shell.execute("whoami").output == "student\n", "default user");
    expect(shell.execute("mkdir projects").success, "create directory");
    expect(shell.execute("cd projects").success, "change directory");
    expect(shell.execute("pwd").output == "/home/student/projects\n", "updated working directory");
    expect(shell.execute("touch hello.txt").success, "create file");
    expect(shell.execute("ls").output.find("hello.txt") != std::string::npos, "list file");
    expect(!shell.execute("sudo rm -rf /").success, "unknown host commands are not executed");
    expect(shell.execute("clear").clear_screen, "clear terminal signal");
    std::cout << "All Navaja Shell Lab core tests passed.\n";
}
