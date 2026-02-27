import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { useTheme } from "../contexts/themeContext";
import { AuthProvider } from "../contexts/authContext";
import { ProjectProvider } from "../contexts/projectContext";
import { FormProvider } from "../contexts/formContext";
import { UIProvider } from "../contexts/uiContext";
import { OrganizationProvider } from "../contexts/organizationContext";
import ProtectedRoute from "../components/ProtectedRoute";
import LoginPage from "./login/login_page";
import ProjectsPage from "./projects/projectsPage";
import ProjectConfigurationPage from "./projectConfiguration/projectConfigurationPage";
import JoinProjectPage from "./joinProject/JoinProjectPage";
import CreateGroupPage from "./joinProject/CreateGroupPage";
import JoinGroupPage from "./joinProject/JoinGroupPage";
import './App.scss';

function App() {
    const { theme, toggleTheme } = useTheme();

    React.useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme);
    }, [theme]);

    return (
        <AuthProvider>
            <UIProvider>
                <OrganizationProvider>
                    <ProjectProvider>
                        <FormProvider>
                            <Router>
                                <div className="app">
                                    <button className="theme-toggle" onClick={toggleTheme}>
                                        {theme === 'light' ? '🌙' : '☀️'}
                                    </button>
                                    <Routes>
                                        <Route path="/" element={<LoginPage />} />

                                        {/* Routes protégées - nécessitent une authentification */}
                                        <Route path="/projets" element={
                                            <ProtectedRoute>
                                                <ProjectsPage />
                                            </ProtectedRoute>
                                        } />
                                        <Route path="/projets/configuration" element={
                                            <ProtectedRoute>
                                                <ProjectConfigurationPage />
                                            </ProtectedRoute>
                                        } />

                                        {/* Routes publiques - accès libre via lien */}
                                        <Route path="/jointproject/:token" element={<JoinProjectPage />} />
                                        <Route path="/jointproject/:token/create-group" element={<CreateGroupPage />} />
                                        <Route path="/jointproject/:token/join-group/:groupId" element={<JoinGroupPage />} />
                                    </Routes>
                                </div>
                            </Router>
                        </FormProvider>
                    </ProjectProvider>
                </OrganizationProvider>
            </UIProvider>
        </AuthProvider>
    )
}

export default App