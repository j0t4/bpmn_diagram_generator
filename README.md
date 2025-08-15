# BPMN Diagram Generator

This project is a web application for generating and viewing BPMN diagrams. It is built using Next.js and TypeScript, with a modular component structure for UI elements and BPMN rendering.

## Features
- Generate BPMN diagrams from process descriptions
- View BPMN diagrams interactively
- Modern UI components
- Extensible architecture

## Project Structure
- `app/` - Main Next.js application files
- `components/` - Reusable React components
- `hooks/` - Custom React hooks
- `lib/` - Utility and service modules
- `public/` - Static assets
- `styles/` - Global and component styles

## Prerequisites
- Node.js (v18 or higher recommended)
- pnpm (package manager)

## Setup
1. **Clone the repository:**
   ```powershell
   git clone <repository-url>
   cd bpmn_diagram_generator
   ```
2. **Install dependencies:**
   ```powershell
   pnpm install
   ```

## Running the Application
1. **Start the development server:**
   ```powershell
   pnpm dev
   ```
2. **Open your browser:**
   Navigate to `http://localhost:3000` to view the app.

## Build for Production
```powershell
pnpm build
pnpm start
```

## Environment Variables
You can configure environment variables in the `.env` file at the project root.

## Contributing
Feel free to open issues or submit pull requests for improvements and new features.

## License
This project is licensed under the MIT License.
