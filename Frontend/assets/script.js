// Profile form submission
const profileForm = document.getElementById("profileForm");

if (profileForm) {
  profileForm.addEventListener("submit", function (e) {
    e.preventDefault();
    alert("✅ Profile updated successfully!");
  });
}
