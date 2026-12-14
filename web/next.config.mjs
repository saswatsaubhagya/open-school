export default {
  async rewrites() {
    return ["login", "logout", "notebook"].map((name) => ({
      source: "/api/" + name,
      destination: "http://127.0.0.1:8080/" + name,
    }));
  },
};
