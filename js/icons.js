// Windows 11 Pro Fluent-style SVG icons for portfolio applications
window.FluentIcons = {
    // 1. File Explorer (Projects)
    projects: `
<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" class="fluent-icon">
  <!-- Back Folder Plate with Gradient -->
  <path d="M4 10C4 7.79086 5.79086 6 8 6H18.5L23.5 12H40C42.2091 12 44 13.7909 44 16V38C44 40.2091 42.2091 42 40 42H8C5.79086 42 4 40.2091 4 38V10Z" fill="url(#explorer-bg)"/>
  
  <!-- Emerging Document (Blue sheet) -->
  <path d="M12 11H36V22H12V11Z" fill="url(#explorer-sheet)" opacity="0.95"/>
  <path d="M16 14H32" stroke="white" stroke-width="1.5" stroke-linecap="round" opacity="0.7"/>
  <path d="M16 17H28" stroke="white" stroke-width="1.5" stroke-linecap="round" opacity="0.7"/>

  <!-- Front Folder Plate (Lower and has a nice curve/shadow) -->
  <path d="M4 16.5C4 14.567 5.567 13 7.5 13H19.2929C20.0885 13 20.8516 13.3161 21.4142 13.8787L24.5355 17H40.5C42.433 17 44 18.567 44 20.5V38.5C44 40.433 42.433 42 40.5 42H7.5C5.567 42 4 40.433 4 38.5V16.5Z" fill="url(#explorer-front)"/>
  
  <!-- Inner Shadow / Accent Border for Front Plate -->
  <path d="M4.5 16.5C4.5 14.8431 5.84315 13.5 7.5 13.5H19.2929C19.956 13.5 20.5918 13.7634 21.0607 14.2322L24.182 17.3536L24.5355 17.5H25H40.5C42.1569 17.5 43.5 18.8431 43.5 20.5V38.5C43.5 40.1569 42.1569 41.5 40.5 41.5H7.5C5.84315 41.5 4.5 40.1569 4.5 38.5V16.5Z" stroke="url(#explorer-stroke)" stroke-opacity="0.5" fill="none"/>

  <!-- Gradients -->
  <defs>
    <linearGradient id="explorer-bg" x1="4" y1="6" x2="4" y2="42" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#E5A93B"/>
      <stop offset="100%" stop-color="#C68115"/>
    </linearGradient>
    <linearGradient id="explorer-sheet" x1="12" y1="11" x2="36" y2="22" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#41A5EE"/>
      <stop offset="100%" stop-color="#1464C0"/>
    </linearGradient>
    <linearGradient id="explorer-front" x1="4" y1="13" x2="44" y2="42" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FFE082"/>
      <stop offset="50%" stop-color="#FFB300"/>
      <stop offset="100%" stop-color="#FF8F00"/>
    </linearGradient>
    <linearGradient id="explorer-stroke" x1="4" y1="13" x2="44" y2="42" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FFFFFF"/>
      <stop offset="100%" stop-color="#FFA000"/>
    </linearGradient>
  </defs>
</svg>
`,

    // 2. Settings (About Me)
    about: `
<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" class="fluent-icon">
  <!-- Backdrop Circle with modern dark blue/slate gradient -->
  <circle cx="24" cy="24" r="21" fill="url(#settings-bg)" />
  <circle cx="24" cy="24" r="21" stroke="url(#settings-border)" stroke-opacity="0.3" stroke-width="0.8" />
  
  <!-- Outer Cog Gear -->
  <path fill-rule="evenodd" clip-rule="evenodd" d="M24 8C23.0059 8 22.1643 8.65349 21.9213 9.6179L21.5714 11.0069C20.4079 11.3653 19.317 11.9333 18.3371 12.6784L17.1352 11.9851C16.269 11.485 15.1582 11.7144 14.5676 12.5152L12.5152 15.3C11.9246 16.1008 12.015 17.228 12.7237 17.9228L13.708 18.8878C13.238 19.924 12.9069 21.0334 12.7275 22.1865L11.2863 22.3865C10.288 22.5251 9.54545 23.3835 9.54545 24.3864V27.6136C9.54545 28.6165 10.288 29.4749 11.2863 29.6135L12.7275 29.8135C12.9069 30.9666 13.238 32.076 13.708 33.1122L12.7237 34.0772C12.015 34.772 11.9246 35.8992 12.5152 36.7L14.5676 39.4848C15.1582 40.2856 16.269 40.515 17.1352 40.0149L18.3371 39.3216C19.317 40.0667 20.4079 40.6347 21.5714 40.9931L21.9213 42.3821C22.1643 43.3465 23.0059 44 24 44H27.2727C28.2668 44 29.1084 43.3465 29.3514 42.3821L29.7013 40.9931C30.8648 40.6347 31.9557 40.0667 32.9356 39.3216L34.1375 40.0149C35.0037 40.515 36.1145 40.2856 36.7051 39.4848L38.7575 36.7C39.3481 35.8992 39.2577 34.772 38.549 34.0772L37.5647 33.1122C38.0347 32.076 38.3658 30.9666 38.5452 29.8135L39.9864 29.6135C40.9847 29.4749 41.7273 28.6165 41.7273 27.6136V24.3864C41.7273 23.3835 40.9847 22.5251 39.9864 22.3865L38.5452 22.1865C38.3658 21.0334 38.0347 19.924 37.5647 18.8878L38.549 17.9228C39.2577 17.228 39.3481 16.1008 38.7575 15.3L36.7051 12.5152C36.1145 11.7144 35.0037 11.485 34.1375 11.9851L32.9356 12.6784C31.9557 11.9333 30.8648 11.3653 29.7013 11.0069L29.3514 9.6179C29.1084 8.65349 28.2668 8 27.2727 8H24ZM24 16C19.5817 16 16 19.5817 16 24C16 28.4183 19.5817 32 24 32C28.4183 32 32 28.4183 32 24C32 19.5817 28.4183 16 24 16ZM24 20C26.2091 20 28 21.7909 28 24C28 26.2091 26.2091 28 24 28C21.7909 28 20 26.2091 20 24C20 21.7909 21.7909 20 24 20Z" fill="url(#settings-gear)"/>
  
  <defs>
    <linearGradient id="settings-bg" x1="24" y1="3" x2="24" y2="45" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#0F5BA3" />
      <stop offset="100%" stop-color="#001F52" />
    </linearGradient>
    <linearGradient id="settings-border" x1="24" y1="3" x2="24" y2="45" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FFFFFF" />
      <stop offset="100%" stop-color="#000000" />
    </linearGradient>
    <linearGradient id="settings-gear" x1="9.5" y1="8" x2="41.7" y2="44" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FFFFFF"/>
      <stop offset="30%" stop-color="#E2E8F0"/>
      <stop offset="100%" stop-color="#94A3B8"/>
    </linearGradient>
  </defs>
</svg>
`,

    // 3. Mail (Contact)
    contact: `
<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" class="fluent-icon">
  <!-- Backdrop Envelope Shell -->
  <path d="M4 12C4 9.79086 5.79086 8 8 8H40C42.2091 8 44 9.79086 44 12V36C44 38.2091 42.2091 40 40 40H8C5.79086 40 4 38.2091 4 36V12Z" fill="url(#mail-body-grad)" />
  
  <!-- Emerging Letter Sheet (Teal/Cyan) -->
  <path d="M10 11C10 9.89543 10.8954 9 12 9H36C37.1046 9 38 9.89543 38 11V25H10V11Z" fill="url(#mail-letter-grad)" opacity="0.95"/>
  <!-- Letter text lines -->
  <path d="M14 13H34" stroke="white" stroke-width="1.5" stroke-linecap="round" opacity="0.6"/>
  <path d="M14 17H30" stroke="white" stroke-width="1.5" stroke-linecap="round" opacity="0.6"/>
  <path d="M14 21H26" stroke="white" stroke-width="1.5" stroke-linecap="round" opacity="0.6"/>

  <!-- Front Flap / Pocket Overlay -->
  <!-- Left/Right folds -->
  <path d="M4 12.5V35.5C4 37.433 5.567 39 7.5 39H40.5C42.433 39 44 37.433 44 35.5V12.5L25.4142 27.5858C24.6332 28.2166 23.3668 28.2166 22.5858 27.5858L4 12.5Z" fill="url(#mail-front-grad)"/>
  
  <!-- Edge highlight for the flap -->
  <path d="M4 12.5L22.5858 27.5858C23.3668 28.2166 24.6332 28.2166 25.4142 27.5858L44 12.5" stroke="url(#mail-flap-border)" stroke-width="1.2" stroke-linecap="round" opacity="0.5" fill="none"/>

  <defs>
    <linearGradient id="mail-body-grad" x1="4" y1="8" x2="4" y2="40" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#1E61AC" />
      <stop offset="100%" stop-color="#0B376A" />
    </linearGradient>
    <linearGradient id="mail-letter-grad" x1="10" y1="9" x2="38" y2="25" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#00D2FF" />
      <stop offset="100%" stop-color="#0078D4" />
    </linearGradient>
    <linearGradient id="mail-front-grad" x1="4" y1="12" x2="44" y2="39" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#2D7FD6" />
      <stop offset="50%" stop-color="#005A9E" />
      <stop offset="100%" stop-color="#004578" />
    </linearGradient>
    <linearGradient id="mail-flap-border" x1="4" y1="12" x2="44" y2="28" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FFFFFF" />
      <stop offset="100%" stop-color="#00D2FF" />
    </linearGradient>
  </defs>
</svg>
`,

    // 4. Terminal
    terminal: `
<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" class="fluent-icon">
  <!-- Terminal Frame / Shell -->
  <rect x="3" y="6" width="42" height="36" rx="6" fill="url(#term-bg-grad)" />
  <rect x="3.5" y="6.5" width="41" height="35" rx="5.5" stroke="url(#term-border-grad)" stroke-opacity="0.4" fill="none" />

  <!-- Title bar dots or mini layout (classic Win11 style: subtle gradient at top) -->
  <path d="M3 13.5H45" stroke="url(#term-divider)" stroke-opacity="0.3" />

  <!-- Code / Cursor characters -->
  <!-- Prompt > -->
  <path d="M9 19L14 22.5L9 26" stroke="#00F2FE" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
  
  <!-- Cursor _ -->
  <line x1="17" y1="26" x2="26" y2="26" stroke="#00FF87" stroke-width="3" stroke-linecap="round" />

  <!-- Some mini simulated lines of code -->
  <rect x="9" y="32" width="22" height="2.5" rx="1.25" fill="#FFFFFF" fill-opacity="0.2" />
  <rect x="34" y="32" width="6" height="2.5" rx="1.25" fill="#FFFFFF" fill-opacity="0.1" />

  <defs>
    <linearGradient id="term-bg-grad" x1="3" y1="6" x2="45" y2="42" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#2D323F" />
      <stop offset="50%" stop-color="#1B1E26" />
      <stop offset="100%" stop-color="#0F1115" />
    </linearGradient>
    <linearGradient id="term-border-grad" x1="3" y1="6" x2="45" y2="42" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FFFFFF" />
      <stop offset="100%" stop-color="#00F2FE" />
    </linearGradient>
    <linearGradient id="term-divider" x1="3" y1="13.5" x2="45" y2="13.5" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FFFFFF" />
      <stop offset="100%" stop-color="#000000" />
    </linearGradient>
  </defs>
</svg>
`,

    // 5. Task Manager
    taskmgr: `
<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" class="fluent-icon">
  <!-- Backdrop Board with Rounded Corners -->
  <rect x="4" y="4" width="40" height="40" rx="8" fill="url(#task-bg-grad)" />
  <rect x="4.5" y="4.5" width="39" height="39" rx="7.5" stroke="url(#task-border-grad)" stroke-opacity="0.3" fill="none" />

  <!-- Internal Grid lines -->
  <path d="M12 4V44M20 4V44M28 4V44M36 4V44" stroke="#FFFFFF" stroke-opacity="0.06" stroke-width="1" />
  <path d="M4 12H44M4 20H44M4 28H44M4 36H44" stroke="#FFFFFF" stroke-opacity="0.06" stroke-width="1" />

  <!-- Heartbeat/Performance Zig-Zag Line -->
  <path d="M4 28L12 28L16 12L21 38L25 22L28 28L34 28L37 16L40 32L44 32" stroke="url(#task-line-grad)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" filter="url(#task-glow)" />

  <defs>
    <!-- Glow filter to make the chart line pop -->
    <filter id="task-glow" x="-2" y="-2" width="52" height="52" filterUnits="userSpaceOnUse">
      <feGaussianBlur stdDeviation="0.8" result="blur" />
      <feMerge>
        <feMergeNode in="blur" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>

    <linearGradient id="task-bg-grad" x1="4" y1="4" x2="4" y2="44" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#0D47A1" />
      <stop offset="100%" stop-color="#00153B" />
    </linearGradient>
    <linearGradient id="task-border-grad" x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FFFFFF" />
      <stop offset="100%" stop-color="#10B981" />
    </linearGradient>
    <linearGradient id="task-line-grad" x1="4" y1="24" x2="44" y2="24" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#10B981" />
      <stop offset="50%" stop-color="#34D399" />
      <stop offset="100%" stop-color="#06B6D4" />
    </linearGradient>
  </defs>
</svg>
`,

    // 6. Photos (Gallery)
    gallery: `
<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" class="fluent-icon">
  <!-- Photo Frame Card -->
  <rect x="4" y="4" width="40" height="40" rx="8" fill="url(#photo-sky-grad)" />
  <rect x="4.5" y="4.5" width="39" height="39" rx="7.5" stroke="url(#photo-border-grad)" stroke-opacity="0.3" fill="none" />

  <!-- Sun in the sky -->
  <circle cx="32" cy="15" r="5" fill="url(#photo-sun-grad)" />

  <!-- Mountains -->
  <!-- Back Mountain (darker/indigo) -->
  <path d="M16 22L29 38C29.5 38.6 28.9 40 27.7 40H4V31L16 22Z" fill="url(#photo-mount-back)" opacity="0.85" />

  <!-- Front Mountain (vibrant cyan/blue) -->
  <path d="M26 17L44 38C44.6 38.7 44.0 40 42.8 40H14.5L26 17Z" fill="url(#photo-mount-front)" />

  <defs>
    <linearGradient id="photo-sky-grad" x1="24" y1="4" x2="24" y2="44" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#F472B6" />      <!-- Pink -->
      <stop offset="45%" stop-color="#A78BFA" />     <!-- Purple -->
      <stop offset="100%" stop-color="#3B82F6" />     <!-- Blue -->
    </linearGradient>
    <linearGradient id="photo-border-grad" x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FFFFFF" />
      <stop offset="100%" stop-color="#000000" />
    </linearGradient>
    <linearGradient id="photo-sun-grad" x1="32" y1="10" x2="32" y2="20" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FBBF24" />
      <stop offset="100%" stop-color="#F59E0B" />
    </linearGradient>
    <linearGradient id="photo-mount-back" x1="4" y1="22" x2="29" y2="40" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#4F46E5" />
      <stop offset="100%" stop-color="#311B92" />
    </linearGradient>
    <linearGradient id="photo-mount-front" x1="14.5" y1="17" x2="44" y2="40" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#06B6D4" />
      <stop offset="100%" stop-color="#0369A1" />
    </linearGradient>
  </defs>
</svg>
`,

    // 7. Notepad (Blog)
    blog: `
<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" class="fluent-icon">
  <!-- Backdrop Cover -->
  <path d="M10 6C10 4.89543 10.8954 4 12 4H39C40.1046 4 41 4.89543 41 6V42C41 43.1046 40.1046 44 39 44H12C10.8954 44 10 43.1046 10 42V6Z" fill="url(#note-cover-grad)" />
  <path d="M10 6C10 4.89543 10.8954 4 12 4H39C40.1046 4 41 4.89543 41 6V42C41 43.1046 40.1046 44 39 44H12C10.8954 44 10 43.1046 10 42V6Z" stroke="url(#note-border-grad)" stroke-opacity="0.3" fill="none" />

  <!-- Sheet of Paper showing on right side -->
  <path d="M15 6H38V42H15V6Z" fill="#FFFFFF" />
  
  <!-- Subtle line rules on paper -->
  <line x1="19" y1="12" x2="34" y2="12" stroke="#E2E8F0" stroke-width="1.5" stroke-linecap="round" />
  <line x1="19" y1="18" x2="34" y2="18" stroke="#E2E8F0" stroke-width="1.5" stroke-linecap="round" />
  <line x1="19" y1="24" x2="30" y2="24" stroke="#E2E8F0" stroke-width="1.5" stroke-linecap="round" />
  <line x1="19" y1="30" x2="34" y2="30" stroke="#E2E8F0" stroke-width="1.5" stroke-linecap="round" />
  <line x1="19" y1="36" x2="26" y2="36" stroke="#E2E8F0" stroke-width="1.5" stroke-linecap="round" />

  <!-- Bookmark Ribbon (red/coral accent) -->
  <path d="M31 6V18L34.5 15L38 18V6H31Z" fill="url(#note-ribbon-grad)" />

  <!-- Wire Rings/Binder loops on the left -->
  <circle cx="10" cy="10" r="2.2" fill="url(#note-ring-grad)" />
  <path d="M8 10H13" stroke="url(#note-ring-stroke)" stroke-width="1.5" stroke-linecap="round" />
  
  <circle cx="10" cy="18" r="2.2" fill="url(#note-ring-grad)" />
  <path d="M8 18H13" stroke="url(#note-ring-stroke)" stroke-width="1.5" stroke-linecap="round" />

  <circle cx="10" cy="26" r="2.2" fill="url(#note-ring-grad)" />
  <path d="M8 26H13" stroke="url(#note-ring-stroke)" stroke-width="1.5" stroke-linecap="round" />

  <circle cx="10" cy="34" r="2.2" fill="url(#note-ring-grad)" />
  <path d="M8 34H13" stroke="url(#note-ring-stroke)" stroke-width="1.5" stroke-linecap="round" />

  <defs>
    <linearGradient id="note-cover-grad" x1="10" y1="4" x2="41" y2="44" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#0288D1" />
      <stop offset="100%" stop-color="#005691" />
    </linearGradient>
    <linearGradient id="note-border-grad" x1="10" y1="4" x2="41" y2="44" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FFFFFF" />
      <stop offset="100%" stop-color="#000000" />
    </linearGradient>
    <linearGradient id="note-ribbon-grad" x1="31" y1="6" x2="38" y2="18" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FF5252" />
      <stop offset="100%" stop-color="#C62828" />
    </linearGradient>
    <linearGradient id="note-ring-grad" x1="10" y1="8" x2="10" y2="12" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#CFD8DC" />
      <stop offset="100%" stop-color="#78909C" />
    </linearGradient>
    <linearGradient id="note-ring-stroke" x1="8" y1="10" x2="13" y2="10" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#ECEFF1" />
      <stop offset="100%" stop-color="#455A64" />
    </linearGradient>
  </defs>
</svg>
`,

    // 8. Edge (Browser)
    browser: `
<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" class="fluent-icon">
  <!-- Continuous Wave/Swirl representing MS Edge in Win11 -->
  <path d="M12 40C6 34 4 26 6 18C8 10 16 4 25 4C36 4 44 13 44 24C44 33 38 41 29 43C22 44.5 15 42 12 40Z" fill="url(#edge-grad1)" />
  <path d="M12 40C16 42 21 43 26 42C36 40 43 31 41 21C39 11 28 8 20 12C14 15 11 21 12 28C13 33 17 37 23 37C28 37 32 33 32 28C32 24 29 21 26 21C24 21 22 23 22 25" stroke="url(#edge-grad2)" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" fill="none" />
  
  <defs>
    <linearGradient id="edge-grad1" x1="6" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#0288D1" />
      <stop offset="50%" stop-color="#26A69A" />
      <stop offset="100%" stop-color="#4CAF50" />
    </linearGradient>
    <linearGradient id="edge-grad2" x1="12" y1="12" x2="32" y2="37" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FFFFFF" />
      <stop offset="100%" stop-color="#00E5FF" />
    </linearGradient>
  </defs>
</svg>
`
};
