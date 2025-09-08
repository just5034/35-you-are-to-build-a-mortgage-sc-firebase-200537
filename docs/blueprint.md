# **App Name**: MortgageMind

## Core Features:

- Mortgage Calculation: Calculates the monthly mortgage payment based on home price, down payment, interest rate, and loan term.
- Scenario Input and Display: Captures and displays input values for home price, down payment, interest rate, and loan term via HTML form elements.
- Scenario Saving: Allows users to save mortgage scenarios with a custom name. Scenarios are saved as objects in a JSON array.
- Local Storage Persistence: Persistently stores the scenarios in the browser's `localStorage` to preserve data across sessions.
- Scenario Listing/Comparison: Presents a comparison list or table of all saved scenarios, displaying key inputs and the calculated monthly payment.
- Scenario Deletion: Provides a "Delete" button for each saved scenario, allowing removal of unwanted scenarios from `localStorage`.
- Accessibility enhancement suggestion (AI): LLM tool intelligently decides when or if a user's configuration of high interest rate and down payment makes them eligible for state and local assistance programs.

## Style Guidelines:

- Primary color: Slate Blue (#778899) to evoke trust and stability in financial planning.
- Background color: Light Gray (#F0F8FF), subtly tinted, provides a clean and calming backdrop.
- Accent color: Soft Sea Green (#98FF98), for highlights and action items, gives a feeling of growth and positive financial outcomes.
- Font: 'Inter', sans-serif, provides a clean and modern feel suitable for body text and headlines.
- Prioritize clear and orderly arrangement of form fields, buttons, and scenario display. Use of grid layouts to maintain alignment is recommended.
- Incorporate simple icons to visually represent key functions (e.g., save, delete) to enhance user understanding and interaction.
- Use subtle transitions and animations for feedback during interactions, like saving or deleting a scenario, providing a smooth user experience.