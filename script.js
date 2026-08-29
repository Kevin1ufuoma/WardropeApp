document.addEventListener("DOMContentLoaded", () => {
  // 1. Selector Hooks - Gender Selection Elements
  const maleBtn = document.getElementById("gender-male");
  const femaleBtn = document.getElementById("gender-female");
  const malePanel = document.getElementById("male-wardrobe");
  const femalePanel = document.getElementById("female-wardrobe");
  
    // 2. Selector Hooks - Dropdown Elements for Color Logic (Updated to be class-free)
  const maleSelects = document.querySelectorAll("#male-wardrobe select");
  const maleColorSection = document.getElementById("male-color-section");
  const femaleSelects = document.querySelectorAll("#female-wardrobe select");
  const femaleColorSection = document.getElementById("female-color-section");


  // 👉 NEW: Selector Hooks - Week Planner Controls 
  const dayButtons = document.querySelectorAll(".day-select-btn");
  const activeDayHeading = document.getElementById("active-day-heading");
  let activePlannedDay = ""; // Tracks the currently selected active calendar day string

  // 3. Gender Selection Control Event Routers
  if (maleBtn && femaleBtn) {
    maleBtn.addEventListener("click", () => {
      maleBtn.classList.add("active");
      femaleBtn.classList.remove("active");
      if (malePanel) malePanel.style.display = "block";
      if (femalePanel) femalePanel.style.display = "none";
    });

    femaleBtn.addEventListener("click", () => {
      femaleBtn.classList.add("active");
      maleBtn.classList.remove("active");
      if (femalePanel) femalePanel.style.display = "block";
      if (malePanel) malePanel.style.display = "none";
    });
  }

    // --- CENTRAL WEEK AGENDA DATA MATRIX WITH LOCALSTORAGE CACHE ---
  
  // 🟢 Fix 1: Pull existing local memory data on load, or fallback to an empty weekly layout object
  const weeklyOutfitsArchive = JSON.parse(localStorage.getItem("wardrobe_weekly_cache")) || {
    monday: null, tuesday: null, wednesday: null, thursday: null, friday: null
  };

  const saveMaleBtn = document.getElementById("save-male-outfit");
  const saveFemaleBtn = document.getElementById("save-female-outfit");

  function processOutfitCommit(genderMode, dropdownSelectors) {
    if (!activePlannedDay) {
      alert("Please select a day of the week from the dashboard first before saving your layout!");
      return;
    }

    const compiledOutfitFile = { gender: genderMode, details: {} };
    
    dropdownSelectors.forEach(selectBox => {
      if (selectBox.parentElement.parentElement.style.display === "none") return;
      
      const labelElement = selectBox.previousElementSibling;
      const labelText = labelElement ? labelElement.textContent.replace(":", "") : selectBox.id;
      compiledOutfitFile.details[labelText] = selectBox.value || "Not Selected";
    });

    weeklyOutfitsArchive[activePlannedDay] = compiledOutfitFile;

    // 🟢 Fix 2: Mirror and save the entire updated data registry array straight into the browser memory keys
    localStorage.setItem("wardrobe_weekly_cache", JSON.stringify(weeklyOutfitsArchive));

    alert(`Success! Your look for ${activePlannedDay.toUpperCase()} has been locked into browser storage memory.`);
  }

  if (saveMaleBtn) {
    saveMaleBtn.addEventListener("click", () => processOutfitCommit("Male", maleSelects));
  }
  if (saveFemaleBtn) {
    saveFemaleBtn.addEventListener("click", () => processOutfitCommit("Female", femaleSelects));
  }



    //Updated Days of the Week Selection Tracking with Auto-Recall Logic
  dayButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      // Clear out active highlight classes from alternative days
      dayButtons.forEach(b => b.classList.remove("active-day"));
      
      // Active highlight focus on the clicked item
      btn.classList.add("active-day");
      
      // Update global active calendar tracker parameter state
      activePlannedDay = btn.getAttribute("data-day");
      
      // Change sidebar metadata subtext instruction safely
      if (activeDayHeading) {
        activeDayHeading.textContent = `Selected Day: ${activePlannedDay.toUpperCase()}`;
        activeDayHeading.style.color = "#0284c7";
        activeDayHeading.style.fontWeight = "700";
      }

      // 🟢 THE RECALL ENGINE CORE CODE: Check if this day has a saved outfit history
      const savedOutfit = weeklyOutfitsArchive[activePlannedDay];

      if (savedOutfit) {
        // 1. Identify gender configuration and simulate an active click event on the right panel button
        if (savedOutfit.gender === "Male") {
          maleBtn.click(); // Programmatically fires click to reveal the male panels layout
          
          // 2. Loop through saved key value pairs to match up specific drop down selection settings
          maleSelects.forEach(selectBox => {
            const labelElement = selectBox.previousElementSibling;
            const labelText = labelElement ? labelElement.textContent.replace(":", "") : selectBox.id;
            
            if (savedOutfit.details[labelText] !== undefined) {
              selectBox.value = savedOutfit.details[labelText] === "Not Selected" ? "" : savedOutfit.details[labelText];
              // Manually fire the built-in change event so our hidden color wheels trigger logic calculations
              selectBox.dispatchEvent(new Event('change'));
            }
          });
        } else if (savedOutfit.gender === "Female") {
          femaleBtn.click(); // Programmatically fires click to reveal the female panels layout
          
          femaleSelects.forEach(selectBox => {
            const labelElement = selectBox.previousElementSibling;
            const labelText = labelElement ? labelElement.textContent.replace(":", "") : selectBox.id;
            
            if (savedOutfit.details[labelText] !== undefined) {
              selectBox.value = savedOutfit.details[labelText] === "Not Selected" ? "" : savedOutfit.details[labelText];
              selectBox.dispatchEvent(new Event('change'));
            }
          });
        }
      } else {
        // 🟢 Fallback behavior: If the day is completely blank, reset all options to baseline default indicators
        maleSelects.forEach(box => { box.value = ""; box.dispatchEvent(new Event('change')); });
        femaleSelects.forEach(box => { box.value = ""; box.dispatchEvent(new Event('change')); });
      }
    });
  });


    // 5. Conditional Color Trigger (Male Track)
  maleSelects.forEach((selectBox) => {
    selectBox.addEventListener("change", () => {
      // 🟢 Fix: Only require the absolute essentials (Top and Waist styles) to show colors
      const topChosen = document.getElementById("male-tops").value !== "";
      const waistChosen = document.getElementById("male-waist").value !== "";

      if (maleColorSection) {
        maleColorSection.style.display = (topChosen && waistChosen) ? "block" : "none";
      }
    });
  });

  // 6. Conditional Color Trigger (Female Track)
  femaleSelects.forEach((selectBox) => {
    selectBox.addEventListener("change", () => {
      // 🟢 Fix: Only require the absolute essentials (Top and Waist styles) to show colors
      const topChosen = document.getElementById("female-tops").value !== "";
      const waistChosen = document.getElementById("female-waist").value !== "";

      if (femaleColorSection) {
        femaleColorSection.style.display = (topChosen && waistChosen) ? "block" : "none";
      }
    });
  });
    // --- CAROUSEL SLIDE ENGINE CONTROLLER ---
  const track = document.getElementById("carousel-track");
  const slides = document.querySelectorAll(".carousel-slide");
  const prevBtn = document.getElementById("prev-btn");
  const nextBtn = document.getElementById("next-btn");
  let currentSlideIndex = 0;

  function updateSlidePosition() {
    if (!track || slides.length === 0) return;
    // Slide left or right dynamically based on index multiplied by width percentage
    track.style.transform = `translateX(-${currentSlideIndex * 100}%)`;
  }

  if (nextBtn) {
    nextBtn.addEventListener("click", () => {
      // Loop back to the start if reaching the maximum slide index
      currentSlideIndex = (currentSlideIndex + 1) % slides.length;
      updateSlidePosition();
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener("click", () => {
      // Loop back to the end if clicking previous on index zero
      currentSlideIndex = (currentSlideIndex - 1 + slides.length) % slides.length;
      updateSlidePosition();
    });
  }

    // --- THE WEEK DATA SCRUBBER / RESET ENGINE ---
  const resetWeekBtn = document.getElementById("reset-week-btn");

  if (resetWeekBtn) {
    resetWeekBtn.addEventListener("click", () => {
      // 1. Confirm choice using a browser native confirmation dialogue alert box
      const userConfirmed = confirm("Are you sure you want to clear out your entire layout schedule for this week? This action cannot be undone.");
      
      if (!userConfirmed) return;

      // 2. Erase the browser local storage cache keys permanently
      localStorage.removeItem("wardrobe_weekly_cache");

      // 3. Reset the live runtime application database dictionary variables back to blank fields
      for (const day in weeklyOutfitsArchive) {
        weeklyOutfitsArchive[day] = null;
      }

      // 4. Force UI elements back to baseline default settings
      // Clear active highlights from the weekday calendar row buttons index
      dayButtons.forEach(b => b.classList.remove("active-day"));
      activePlannedDay = ""; // Empty out active layout tracker state variables
      
      if (activeDayHeading) {
        activeDayHeading.textContent = "Selected Day: None (Choose below)";
        activeDayHeading.style.color = "#64748b";
        activeDayHeading.style.fontWeight = "600";
      }

      // Force select fields across both sidebar wardrobe panels to blank options
      maleSelects.forEach(box => { box.value = ""; box.dispatchEvent(new Event('change')); });
      femaleSelects.forEach(box => { box.value = ""; box.dispatchEvent(new Event('change')); });

      alert("Your weekly layout planner state has been completely scrubbed clean! You can now map out a new style profile.");
    });
  }

    // --- COMMUNITY CHAT PANEL PANEL TOGGLE ENGINE ---
  const chatToggle = document.getElementById("chat-toggle-widget");
  const chatDrawer = document.getElementById("community-chat-room");
  const closeChat = document.getElementById("close-chat-btn");
  const sendLookBtn = document.getElementById("send-look-btn");
  const chatMessageInput = document.getElementById("chat-message-input");
  const chatFeedViewport = document.getElementById("chat-feed-viewport");

  if (chatToggle && chatDrawer && closeChat) {
    // Reveal panel on active icon widget select click
    chatToggle.addEventListener("click", () => {
      chatDrawer.style.display = "flex";
      chatToggle.style.display = "none"; // Temporarily hide floating icon while room is active
    });

    // Fold panel shut on action dismiss click
    closeChat.addEventListener("click", () => {
      chatDrawer.style.display = "none";
      chatToggle.style.display = "flex"; // Bring floating icon back
    });
  }

    // Frontend Simulator: Create card object nodes locally on send click
  const chatLookUpload = document.getElementById("chat-look-upload"); // 🟢 Added to read the file slot

  if (sendLookBtn && chatMessageInput && chatFeedViewport) {
    sendLookBtn.addEventListener("click", () => {
      const textMessage = chatMessageInput.value.trim();
      
      // Validation Rule: Require either a text description or an attached image to publish
      const hasImage = chatLookUpload && chatLookUpload.files.length > 0;
      if (textMessage === "" && !hasImage) return;

      // 🟢 Dynamic Image Tag Builder: If a photo is attached, generate a live browser-native URL
      let generatedImageTag = "";
      if (hasImage) {
        const imgUrl = URL.createObjectURL(chatLookUpload.files[0]);
        generatedImageTag = `<img src="${imgUrl}" alt="Community uploaded outfit" style="width:100%; max-height:220px; object-fit:cover; border-radius:6px; margin:8px 0;" />`;
      } else {
        // Fallback layout if they are just sharing a text style tip without a picture
        generatedImageTag = `<div class="card-outfit-image-placeholder" style="background-color:#f1f5f9; color:#64748b; font-size:0.8rem; padding:10px; text-align:center; border-radius:6px; margin:8px 0;">✨ Text-only style tip</div>`;
      }

      const dynamicCard = document.createElement("div");
      dynamicCard.className = "community-look-card";
      dynamicCard.innerHTML = `
        <div class="card-author-line">
          <strong>You (Local User)</strong> <span class="card-timestamp">Just Now</span>
        </div>
        ${generatedImageTag} <!-- 🟢 Displays the real image instead of the placeholder text -->
        <p class="card-caption">${textMessage}</p>
        <div class="card-actions-bar">
          <button class="card-like-btn" onclick="this.classList.toggle('liked')">❤️ Like (<span class="like-num">0</span>)</button>
          <button class="card-comment-trigger-btn" onclick="alert('Comment section active! Type a reply...')">💬 Comment</button>
        </div>
      `;

      // Prepend cards to view newest shares first
      chatFeedViewport.insertBefore(dynamicCard, chatFeedViewport.firstChild);
      
      // Clean up inputs so the form resets perfectly for the next post
      chatMessageInput.value = ""; 
      if (chatLookUpload) chatLookUpload.value = ""; 
    });
  }



});
