#include "navaja/filesystem.hpp"

#include <sstream>

namespace navaja {

VirtualFileSystem::VirtualFileSystem() : root_(std::make_shared<Node>()) {
    root_->name = "/";
    (void)make_directory("/home");
    (void)make_directory("/home/student");
    (void)make_directory("/home/student/Documents");
    (void)make_directory("/home/student/Downloads");
    (void)make_directory("/etc");
    (void)make_directory("/tmp");
    (void)create_file("/home/student/README.txt",
        "Welcome to Navaja Shell Lab!\nThis is a simulated Linux environment.\n");
    (void)create_file("/etc/os-release",
        "NAME=\"Navaja Lab OS\"\nPRETTY_NAME=\"Navaja Shell Lab\"\n");
}

std::string VirtualFileSystem::normalize(const std::string& input) const {
    const std::string joined = (!input.empty() && input.front() == '/')
        ? input : cwd_ + "/" + input;
    std::vector<std::string> parts;
    std::istringstream stream(joined);
    std::string part;
    while (std::getline(stream, part, '/')) {
        if (part.empty() || part == ".") continue;
        if (part == "..") {
            if (!parts.empty()) parts.pop_back();
        } else {
            parts.push_back(part);
        }
    }
    std::string result = "/";
    for (std::size_t i = 0; i < parts.size(); ++i) {
        if (i != 0) result += "/";
        result += parts[i];
    }
    return result;
}

std::shared_ptr<Node> VirtualFileSystem::resolve(const std::string& path) const {
    const auto normalized = normalize(path);
    auto current = root_;
    if (normalized == "/") return current;
    std::istringstream stream(normalized.substr(1));
    std::string part;
    while (std::getline(stream, part, '/')) {
        if (current->kind != Node::Kind::Directory) return nullptr;
        const auto it = current->children.find(part);
        if (it == current->children.end()) return nullptr;
        current = it->second;
    }
    return current;
}

std::pair<std::shared_ptr<Node>, std::string>
VirtualFileSystem::resolve_parent(const std::string& path) const {
    const auto normalized = normalize(path);
    const auto split = normalized.find_last_of('/');
    const auto parent_path = split == 0 ? "/" : normalized.substr(0, split);
    return {resolve(parent_path), normalized.substr(split + 1)};
}

std::vector<std::string> VirtualFileSystem::list(const std::string& path) const {
    const auto node = resolve(path.empty() ? cwd_ : path);
    if (!node || node->kind != Node::Kind::Directory) return {};
    std::vector<std::string> entries;
    for (const auto& [name, child] : node->children) {
        entries.push_back(child->kind == Node::Kind::Directory ? name + "/" : name);
    }
    return entries;
}

std::string VirtualFileSystem::read(const std::string& path) const {
    const auto node = resolve(path);
    if (!node || node->kind != Node::Kind::File) return {};
    return node->content;
}

bool VirtualFileSystem::make_directory(const std::string& path) {
    auto [parent, name] = resolve_parent(path);
    if (!parent || parent->kind != Node::Kind::Directory || name.empty()
        || parent->children.contains(name) || node_count_ >= MaxNodes) return false;
    auto node = std::make_shared<Node>();
    node->kind = Node::Kind::Directory;
    node->name = name;
    parent->children.emplace(name, std::move(node));
    ++node_count_;
    return true;
}

bool VirtualFileSystem::create_file(const std::string& path, const std::string& content) {
    auto [parent, name] = resolve_parent(path);
    if (!parent || parent->kind != Node::Kind::Directory || name.empty()
        || parent->children.contains(name) || node_count_ >= MaxNodes) return false;
    auto node = std::make_shared<Node>();
    node->kind = Node::Kind::File;
    node->name = name;
    node->content = content;
    parent->children.emplace(name, std::move(node));
    ++node_count_;
    return true;
}

bool VirtualFileSystem::change_directory(const std::string& path) {
    const auto target = normalize(path.empty() ? "/home/student" : path);
    const auto node = resolve(target);
    if (!node || node->kind != Node::Kind::Directory) return false;
    cwd_ = target;
    return true;
}

std::string VirtualFileSystem::working_directory() const { return cwd_; }

} // namespace navaja
