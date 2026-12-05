/// <reference types="vite/client" />

declare module "virtual:study-data" {
  const data: import("./content/parse").StudyData;
  export default data;
}
