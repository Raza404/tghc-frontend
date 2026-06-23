const API_BASE_URL =
  import.meta.env.VITE_API_URL;

export const authService = {

  async sendOtp(firstName, lastName, email) {

    const response = await fetch(
      `${API_BASE_URL}/auth/send-otp`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          firstName,
          lastName,
          email
        })
      }
    );

    return response.json();
  },

  async verifyOtp(email, otp) {

    const response = await fetch(
      `${API_BASE_URL}/auth/verify-otp`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email,
          otp
        })
      }
    );

    return response.json();
  },

  async logout() {

    localStorage.clear();

    return {
      success: true
    };

  }
};