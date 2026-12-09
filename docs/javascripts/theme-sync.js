(function () {
    const params = new URLSearchParams(window.location.search);
    const themeParam = params.get("theme");
    if (themeParam === "light" || themeParam === "dark") {
        const scheme = themeParam === "light" ? "default" : "slate";
        document.body.setAttribute("data-md-color-scheme", scheme);
        // Сохраняем в стандартное хранилище MkDocs Material
        const palette = JSON.parse(localStorage.getItem("/.__palette") || "{}");
        palette.index = themeParam === "light" ? 1 : 0;
        palette.color = { scheme: scheme, primary: "custom", accent: "custom" };
        localStorage.setItem("/.__palette", JSON.stringify(palette));
    }
})();
