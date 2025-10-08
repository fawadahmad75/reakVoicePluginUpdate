/**
 * Implementation of the presentation of the audio player.
 *
 * This audio player has been inspired by the following sources:
 *
 * - https://css-tricks.com/lets-create-a-custom-audio-player/
 * - https://codepen.io/idorenyinudoh/pen/GRjBXER (the same above but in codepen)
 *
 * - https://www.smashingmagazine.com/2021/12/create-custom-range-input-consistent-browsers/
 *
 * Note that this audio player is used only when the converter is different from 'speechsynthesis-api' and actual
 * audio files are used.
 */

document.addEventListener("DOMContentLoaded", daextrevopMain);

function daextrevopMain() {
  const playIconContainer = document.getElementById("daextrevop-play-icon");
  const audioPlayerContainer = document.getElementById(
    "daextrevop-audio-player-container"
  );
  const seekSlider = document.getElementById("daextrevop-seek-slider");
  const volumeSlider = document.getElementById("daextrevop-volume-slider");
  const muteIconContainer = document.getElementById("daextrevop-mute-icon");
  const playCircle = document.getElementById("daextrevop-play-circle");
  const pauseCircle = document.getElementById("daextrevop-pause-circle");
  const volumeMax = document.getElementById("daextrevop-volume-max");
  const volumeX = document.getElementById("daextrevop-volume-x");
  const durationContainer = document.getElementById("daextrevop-duration");
  const currentTimeContainer = document.getElementById(
    "daextrevop-current-time"
  );
  const outputContainer = document.getElementById("daextrevop-volume-output");

  let playState = "play";
  let muteState = "unmute";
  let raf = null;

  function getAudioElement() {
    return document.querySelector("audio");
  }

  let audio = getAudioElement();
  if (!audio || !playIconContainer) return;

  function reinitializeAudio() {
    audio = getAudioElement();
    if (!audio) return;
    attachEventListeners();
    updateUI();
  }

  function updateUI() {
    // Check if a valid duration is already available
    if (audio.duration && isFinite(audio.duration) && audio.duration > 0) {
      console.log("Audio duration available:", audio.duration);
      displayDuration();
      setSliderMax();
      displayBufferedAmount();
    } else {
      // Wait for the metadata to load before updating the UI
      audio.addEventListener("loadedmetadata", function metadataHandler() {
        console.log("Loaded metadata: Audio duration:", audio.duration);
        if (isFinite(audio.duration)) {
          displayDuration();
          setSliderMax();
          displayBufferedAmount();
        }
        // Remove the event listener once handled
        audio.removeEventListener("loadedmetadata", metadataHandler);
      });
    }
  }

  function attachEventListeners() {
    playIconContainer.addEventListener("click", togglePlay);
    muteIconContainer.addEventListener("click", toggleMute);
    seekSlider.addEventListener("input", updateSeekUI);
    seekSlider.addEventListener("change", seekAudio);
    volumeSlider.addEventListener("input", updateVolume);
    audio.addEventListener("progress", displayBufferedAmount);
    audio.addEventListener("ended", resetPlayButton);
  }

  function togglePlay() {
    if (!audio) reinitializeAudio();
    if (playState === "play") {
      audio.play();
      playCircle.classList.add("daextrevop-display-none");
      pauseCircle.classList.remove("daextrevop-display-none");
      raf = requestAnimationFrame(whilePlaying);
      playState = "pause";
      sessionStorage.setItem("userInitiatedPlayback", "true"); // Always set autoplay ON
    } else {
      audio.pause();
      playCircle.classList.remove("daextrevop-display-none");
      pauseCircle.classList.add("daextrevop-display-none");
      cancelAnimationFrame(raf);
      playState = "play";
      sessionStorage.removeItem("userInitiatedPlayback"); // Only remove if user manually pauses
    }
  }

  function toggleMute() {
    if (!audio) reinitializeAudio();
    if (muteState === "unmute") {
      volumeMax.classList.add("daextrevop-display-none");
      volumeX.classList.remove("daextrevop-display-none");
      audio.muted = true;
      muteState = "mute";
    } else {
      volumeMax.classList.remove("daextrevop-display-none");
      volumeX.classList.add("daextrevop-display-none");
      audio.muted = false;
      muteState = "unmute";
    }
  }

  function updateSeekUI(e) {
    seekSlider.value = e.target.value;
    currentTimeContainer.textContent = calculateTime(seekSlider.value);
    if (!audio.paused) cancelAnimationFrame(raf);
  }

  function seekAudio() {
    audio.currentTime = seekSlider.value;
    if (!audio.paused) requestAnimationFrame(whilePlaying);
  }

  function updateVolume(e) {
    const value = e.target.value;
    outputContainer.textContent = value;
    audio.volume = value / 100;
  }

  function resetPlayButton() {
    playCircle.classList.remove("daextrevop-display-none");
    pauseCircle.classList.add("daextrevop-display-none");
    playState = "play";
  }

  function displayDuration() {
    durationContainer.textContent = calculateTime(audio.duration);
  }

  function setSliderMax() {
    seekSlider.max = Math.floor(audio.duration);
  }

  function displayBufferedAmount() {
    if (audio.buffered.length > 0) {
      const bufferedAmount = Math.floor(
        audio.buffered.end(audio.buffered.length - 1)
      );
      audioPlayerContainer.style.setProperty(
        "--buffered-width",
        `${(bufferedAmount / seekSlider.max) * 100}%`
      );
    }
  }

  function whilePlaying() {
    seekSlider.value = Math.floor(audio.currentTime);
    currentTimeContainer.textContent = calculateTime(seekSlider.value);
    audioPlayerContainer.style.setProperty(
      "--seek-before-width",
      `${(seekSlider.value / seekSlider.max) * 100}%`
    );
    raf = requestAnimationFrame(whilePlaying);
  }

  function calculateTime(secs) {
    const minutes = Math.floor(secs / 60);
    const seconds = Math.floor(secs % 60);
    return `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
  }

  // Auto-start playback if it was initiated previously
  if (sessionStorage.getItem("userInitiatedPlayback") === "true") {
    if (audio.duration && isFinite(audio.duration) && audio.duration > 0) {
      audio.play();
      playCircle.classList.add("daextrevop-display-none");
      pauseCircle.classList.remove("daextrevop-display-none");
      requestAnimationFrame(whilePlaying);
      playState = "pause";
    } else {
      audio.addEventListener("loadedmetadata", function metadataHandler() {
        audio.play();
        playCircle.classList.add("daextrevop-display-none");
        pauseCircle.classList.remove("daextrevop-display-none");
        requestAnimationFrame(whilePlaying);
        playState = "pause";
        audio.removeEventListener("loadedmetadata", metadataHandler);
      });
    }
  }

  attachEventListeners();
  updateUI();

  document.addEventListener("slideChange", () => {
    setTimeout(reinitializeAudio, 500);
  });
}
