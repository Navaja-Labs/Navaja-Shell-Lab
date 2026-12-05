#pragma once

#include <cstddef>
#include <map>
#include <memory>
#include <string>
#include <vector>

namespace navaja {

struct Node {
    enum class Kind { Directory, File };
    Kind kind{Kind::Directory};
    std::string name;
    std::string content;
    std::map<std::string, std::shared_ptr<Node>> children;
};

class VirtualFileSystem {
public:
    VirtualFileSystem();

    [[nodiscard]] std::vector<std::string> list(const std::string& path) const;
    [[nodiscard]] std::string read(const std::string& path) const;
    bool make_directory(const std::string& path);
    bool create_file(const std::string& path, const std::string& content = {});
    bool change_directory(const std::string& path);
    [[nodiscard]] std::string working_directory() const;

private:
    std::shared_ptr<Node> root_;
    std::string cwd_{"/home/student"};
    std::size_t node_count_{1};
    static constexpr std::size_t MaxNodes = 2048;

    [[nodiscard]] std::string normalize(const std::string& path) const;
    [[nodiscard]] std::shared_ptr<Node> resolve(const std::string& path) const;
    [[nodiscard]] std::pair<std::shared_ptr<Node>, std::string>
    resolve_parent(const std::string& path) const;
};

} // namespace navaja
