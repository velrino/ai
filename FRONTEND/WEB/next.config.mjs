export default {
  trailingSlash: true,
  output: process.env.PAGES_BASE_PATH ? "export" : undefined,
  basePath: process.env.PAGES_BASE_PATH ?? "",
}
