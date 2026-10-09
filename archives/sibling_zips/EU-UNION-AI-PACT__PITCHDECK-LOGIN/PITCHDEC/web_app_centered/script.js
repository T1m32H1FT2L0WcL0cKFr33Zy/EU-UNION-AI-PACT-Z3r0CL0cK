document.addEventListener('DOMContentLoaded', () => {
    const correctCode = "732233";
    let currentInput = "";

    const feedbackDisplay = document.getElementById('feedback-display');
    const buttons = document.querySelectorAll('.key-btn');
    const overlayContainer = document.querySelector('.overlay-container');

    buttons.forEach(btn => {
        btn.addEventListener('click', () => {
            const value = btn.getAttribute('data-value');
            handleInput(value);
        });
    });

    function handleInput(value) {
        if (currentInput.length < correctCode.length) {
            currentInput += value;
            updateDisplay();

            // Trigger Reaction Glow
            feedbackDisplay.classList.add('input-reaction');
            setTimeout(() => {
                feedbackDisplay.classList.remove('input-reaction');
            }, 150);

            if (currentInput.length === correctCode.length) {
                checkCode();
            }
        }
    }

    function updateDisplay() {
        // Show dots instead of numbers for security/style
        feedbackDisplay.textContent = "•".repeat(currentInput.length);
    }

    function checkCode() {
        if (currentInput === correctCode) {
            handleSuccess();
        } else {
            handleFailure();
        }
    }

    function handleSuccess() {
        feedbackDisplay.textContent = "LOGIN SUCCESS";
        feedbackDisplay.style.background = "rgba(0, 255, 0, 0.6)";

        // Create a large success message
        const successMsg = document.createElement('div');
        successMsg.className = 'success-message';
        successMsg.innerHTML = "Access Granted<br>🔓";
        overlayContainer.appendChild(successMsg);

        // Hide keypad
        document.querySelector('.keypad').style.display = 'none';

        // Redirect to the video after 2 seconds
        setTimeout(() => {
            window.location.href = "../grok-video-c20d831d-78c3-4f96-a129-195beb557856.mp4";
        }, 2000);
    }

    function handleFailure() {
        feedbackDisplay.textContent = "ERROR";
        feedbackDisplay.style.background = "rgba(255, 0, 0, 0.6)";
        feedbackDisplay.classList.add('shake');

        setTimeout(() => {
            currentInput = "";
            feedbackDisplay.textContent = "Enter Code";
            feedbackDisplay.style.background = "rgba(0,0,0,0.5)";
            feedbackDisplay.classList.remove('shake');
        }, 1000);
    }

    // Seamless Loop Implementation
    const videos = document.querySelectorAll('video');
    videos.forEach(setupSeamlessLoop);

    function setupSeamlessLoop(video) {
        if (video.readyState >= 1) {
            initLoop(video);
        } else {
            video.addEventListener('loadedmetadata', () => initLoop(video));
        }
    }

    function initLoop(video) {
        // Avoid double init
        if (video.dataset.loopInit) return;
        video.dataset.loopInit = "true";

        const parent = video.parentElement;
        const clone = video.cloneNode(true);

        // Setup clone
        clone.removeAttribute('id'); // Avoid duplicate IDs
        clone.pause();
        clone.currentTime = 0;
        clone.style.opacity = '0';
        clone.style.position = 'absolute';
        clone.style.top = '0';
        clone.style.left = '0';
        clone.style.width = '100%';
        clone.style.height = '100%';
        clone.style.objectFit = 'cover';

        // Insert clone
        parent.appendChild(clone);

        let active = video;
        let next = clone;
        let isFading = false;
        // Get target opacity from the computed style of the original video
        const targetOpacity = window.getComputedStyle(video).opacity || '1';

        // Ensure active has transition property for smooth fade
        active.style.transition = 'opacity 3s linear';
        next.style.transition = 'opacity 3s linear';

        // Time check loop
        setInterval(() => {
            if (isFading) return;

            // Check if active video is near end (start fade 3s before end)
            if (active.currentTime > 0 && active.duration > 0 && (active.duration - active.currentTime < 3.5)) {
                performCrossFade();
            }
        }, 50);

        function performCrossFade() {
            isFading = true;

            // Prepare next video
            next.currentTime = 0;
            next.play().then(() => {
                // Fade out active, fade in next
                active.style.opacity = '0';
                next.style.opacity = targetOpacity;

                setTimeout(() => {
                    // Reset old active
                    active.pause();
                    active.currentTime = 0;
                    active.style.opacity = '0'; // Ensure it stays hidden
                    active.style.zIndex = '0'; // Move to back
                    next.style.zIndex = '1';   // Move to front

                    // Swap references
                    const temp = active;
                    active = next;
                    next = temp;

                    isFading = false;
                }, 3000); // Match transition duration
            }).catch(e => console.error("Play failed", e));
        }
    }
});
