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
    expect(shell.execute("echo \"hello small world\"").output == "hello small world\n",
        "quoted arguments remain a single argument");
    expect(shell.execute("cat /home/student/README.txt").output.find("simulated Linux environment") != std::string::npos,
        "read virtual file");
    expect(!shell.execute("sudo rm -rf /").success, "unknown host commands are not executed");
    expect(!shell.execute(std::string(4097, 'x')).success, "reject oversized command input");
    expect(shell.execute("clear").clear_screen, "clear terminal signal");

    navaja::VirtualFileSystem filesystem;
    std::size_t created = 0;
    for (std::size_t i = 0; i < 3000; ++i) {
        if (filesystem.create_file("/tmp/file-" + std::to_string(i))) ++created;
    }
    expect(created < 3000, "virtual filesystem enforces its node limit");
    std::cout << "All Navaja Shell Lab core tests passed.\n";
}
