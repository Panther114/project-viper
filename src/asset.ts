/** Resolves a public-folder path against the deployment base (for example /project-viper/). */
export const asset = (path: string) => import.meta.env.BASE_URL + path.replace(/^\//, '')
