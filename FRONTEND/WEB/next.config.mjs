const basePath = process.env.PAGES_BASE_PATH ?? ""

export default {
  devIndicators: false,
  trailingSlash: true,
  output: basePath ? "export" : undefined,
  basePath,
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
    NEXT_PUBLIC_BASE_API_URL: `${basePath}/data`,
  },
}
