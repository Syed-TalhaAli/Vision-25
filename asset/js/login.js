document.addEventListener("DOMContentLoaded", () => {
    const loginWrapper = document.querySelector(".loginWrapper");
    const loginLinks = document.querySelectorAll(".login-link a");
    const closeBtn = document.querySelector(".close-btn");

    loginLinks.forEach(link => {
        link.addEventListener("click", (e) => {
            e.preventDefault();
            loginWrapper.style.display = "flex";
        });
    });

    closeBtn.addEventListener("click", () => {
        loginWrapper.style.display = "none";
    });

    loginWrapper.addEventListener("click", (e) => {
        if (e.target === loginWrapper) {
            loginWrapper.style.display = "none";
        }
    });

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
            loginWrapper.style.display = "none";
        }
    });
});