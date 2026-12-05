#include "navaja/shell.hpp"

#include <sstream>

namespace navaja {

Shell::Shell() = default;

std::vector<std::string> Shell::tokenize(const std::string& input) const {
    std::istringstream stream(input);
    std::vector<std::string> tokens;
    std::string token;
    char quote = '\0';
    bool escaping = false;

    for (const char character : input) {
        if (escaping) {
            token += character;
            escaping = false;
        } else if (character == '\\' && quote != '\'') {
            escaping = true;
        } else if ((character == '"' || character == '\'') && (quote == '\0' || quote == character)) {
            quote = quote == '\0' ? character : '\0';
        } else if (character == ' ' || character == '\t') {
            if (quote != '\0') {
                token += character;
            } else if (!token.empty()) {
                tokens.push_back(token);
                token.clear();
            }
        } else {
            token += character;
        }
    }

    if (escaping) token += '\\';
    if (!token.empty()) tokens.push_back(token);
    return tokens;
}

std::string Shell::prompt() const {
    return username_ + "@navaja:" + filesystem_.working_directory() + "$ ";
}

CommandResult Shell::execute(const std::string& input) {
    if (input.size() > 4096) return {"shell: command is too long (4096 byte limit)\n", false};
    const auto args = tokenize(input);
    if (args.empty()) return {};

    const auto& command = args.front();
    const auto argument = [&args](std::size_t index, const std::string& fallback = {}) {
        return index < args.size() ? args[index] : fallback;
    };

    if (command == "help") {
        return {"Available commands: help, pwd, ls, cd, mkdir, touch, cat, echo, whoami, uname, clear\n"
                "All commands run inside the virtual lab. Host commands are never executed.\n"};
    }
    if (command == "pwd") return {filesystem_.working_directory() + "\n"};
    if (command == "whoami") return {username_ + "\n"};
    if (command == "uname") return {"Navaja-Lab 0.1.0 (simulated kernel)\n"};
    if (command == "clear") return {{}, true, true};
    if (command == "ls") {
        const auto entries = filesystem_.list(argument(1, "."));
        if (entries.empty()) return {"(empty)\n"};
        std::string output;
        for (const auto& entry : entries) output += entry + "  ";
        return {output + "\n"};
    }
    if (command == "cd") {
        const auto target = argument(1, "/home/student");
        if (!filesystem_.change_directory(target))
            return {"cd: " + target + ": No such directory\n", false};
        return {};
    }
    if (command == "mkdir" || command == "touch") {
        const auto target = argument(1);
        if (target.empty()) return {command + ": missing operand\n", false};
        const bool created = command == "mkdir"
            ? filesystem_.make_directory(target) : filesystem_.create_file(target);
        if (!created) return {command + ": cannot create '" + target + "'\n", false};
        return {};
    }
    if (command == "cat") {
        const auto target = argument(1);
        if (target.empty()) return {"cat: missing file operand\n", false};
        const auto content = filesystem_.read(target);
        if (content.empty()) return {"cat: " + target + ": No such file or empty file\n", false};
        return {content};
    }
    if (command == "echo") {
        std::string output;
        for (std::size_t i = 1; i < args.size(); ++i) {
            if (i > 1) output += " ";
            output += args[i];
        }
        return {output + "\n"};
    }
    return {command + ": command not found. Type 'help' for available commands.\n", false};
}

} // namespace navaja
