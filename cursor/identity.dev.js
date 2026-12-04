// Runtime copy of cursor/identity.dev.ts. The identity helper imports this
// path, and the dev bundler does not remap that .js import onto the .ts file.
// Keep the viewer in both files the same.

export const DEV_VIEWER = {
  sub: "user:dev",
  email: "dev@example.com",
  name: "Dev Viewer",
  teamId: 1,
  teamRole: "admin",
};
