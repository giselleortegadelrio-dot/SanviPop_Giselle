import { AuthService } from "./classes/auth-service";
import { MyGeolocation } from "./classes/my-geolocation";
import type { LoginData } from "./interfaces/user";
import { ErrorUtils } from "./classes/error-utils";

const authService = new AuthService();
const loginForm = document.getElementById("form-login") as HTMLFormElement;

authService
  .checkToken()
  .then(() => location.assign("index.html"))
  .catch(() => {
    //opcional
  });

loginForm.addEventListener("submit", async (event: Event): Promise<void> => {
  event.preventDefault();

  const loginData: LoginData = {
    email: (loginForm.elements.namedItem("email") as HTMLInputElement).value,
    password: (loginForm.elements.namedItem("password") as HTMLInputElement)
      .value,
  };

  try {
    const coords = await MyGeolocation.getLocation();
    loginData.lat = coords.latitude;
    loginData.lng = coords.longitude;
  } catch {
    //es opcional
  }

  try {
    await authService.login(loginData);
    location.assign("index.html");
  } catch (error) {
    alert(ErrorUtils.getMessage(error, "Could not log in"));
  }
});
