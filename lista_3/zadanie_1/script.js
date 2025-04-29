const hamburgerMenu = document.querySelector('.hamburger-menu');
const navLinks = document.querySelector('.nav-links');
const dropdownToggles = document.querySelectorAll('.dropdown > a');

hamburgerMenu.addEventListener('click', () => {
    navLinks.classList.toggle('open');
    hamburgerMenu.classList.toggle('open');
});

dropdownToggles.forEach(toggle => {
    toggle.addEventListener('click', (e) => {
        e.preventDefault();
        const dropdown = toggle.parentNode;
        dropdown.classList.toggle('open');
    });
});

document.addEventListener('DOMContentLoaded', () => {
    const imagesToLoad = document.querySelectorAll('img');

    const loadImagePromise = (imgElement) => {
        return new Promise((resolve, reject) => {
            if (imgElement.complete) {
                resolve();
            } else {
                imgElement.onload = () => {
                    imgElement.classList.add('loaded');
                    resolve();
                };
                imgElement.onerror = () => {
                    console.error(`Nie udało się załadować obrazu: ${imgElement.src}`);
                    reject();
                };
            }
        });
    };

    const imagePromises = Array.from(imagesToLoad).map(loadImagePromise);

    Promise.all(imagePromises)
        .then(() => {
            console.log('Wszystkie główne obrazki załadowane.');
        })
        .catch(() => {
            console.error('Wystąpił błąd podczas ładowania niektórych głównych obrazków.');
        });
});