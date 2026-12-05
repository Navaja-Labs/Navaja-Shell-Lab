#pragma once

#include "navaja/filesystem.hpp"

#include <string>
#include <vector>

namespace navaja {

struct CommandResult {
    std::string output;
    bool success{true};
    bool clear_screen{false};
};

class Shell {
public:
    Shell();
    [[nodiscard]] CommandResult execute(const std::string& input);
    [[nodiscard]] std::string prompt() const;

private:
    VirtualFileSystem filesystem_;
    std::string username_{"student"};
    std::vector<std::string> history_;

    [[nodiscard]] std::vector<std::string> tokenize(const std::string& input) const;
};

} // namespace navaja
