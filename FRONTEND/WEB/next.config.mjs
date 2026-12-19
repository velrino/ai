export default {
  output: process.env.PAGES_BASE_PATH ? "export" : undefined,
  basePath: process.env.PAGES_BASE_PATH ?? "",
}
