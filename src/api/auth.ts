import { request } from "@/config/axios";

// 用户登录
export function loginApi(data: { username: string; password: string }) {
  return request.post("/sys/auth/login", data);
}

// 获取用户权限
export function getUserPermissionsApi() {
  return request.get<void>("/sys/auth/user/permissions");
}