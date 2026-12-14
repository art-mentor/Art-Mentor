
import { Navigate, Route, Routes } from "react-router-dom";

import Landing from "../pages/Landing";
import Login from "../pages/Login";
import Signup from "../pages/Signup";
import Onboarding from "../pages/Onboarding";
import StartingPoint from "../pages/StartingPoint";

import Dashboard from "../pages/Dashboard";
import Assessment from "../pages/Assessment";
import AssessmentUpload from "../pages/AssessmentUpload";
import AssessmentResult from "../pages/AssessmentResult";
import ArtPath from "../pages/ArtPath";
import Mission from "../pages/Mission";
import MissionComplete from "../pages/MissionComplete";
import MissionReview from "../pages/MissionReview";
import ArtworkReflection from "../pages/ArtworkReflection";
import SketchlingInsight from "../pages/SketchlingInsight";
import ArtworkGuide from "../pages/ArtworkGuide";
import CompareMyDrawing from "../pages/CompareMyDrawing";
import ArtworkJournal from "../pages/ArtworkJournal";
import SubjectBreakdown from "../pages/SubjectBreakdown";
import HowToUse from "../pages/HowToUse";
import Profile from "../pages/Profile";
import Settings from "../pages/Setting";
import Notifications from "../pages/Notifications";

import WorkspaceLayout from "../layouts/WorkspaceLayout";

function WorkspacePage({ children }) {
  return <WorkspaceLayout>{children}</WorkspaceLayout>;
}

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public pages */}
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/onboarding" element={<Onboarding />} />

      <Route
        path="/starting-point"
        element={<StartingPoint />}
      />

      {/* Main workspace */}
      <Route
        path="/dashboard"
        element={
          <WorkspacePage>
            <Dashboard />
          </WorkspacePage>
        }
      />

      <Route
        path="/art-path"
        element={
          <WorkspacePage>
            <ArtPath />
          </WorkspacePage>
        }
      />

      <Route
        path="/mission"
        element={
          <WorkspacePage>
            <Mission />
          </WorkspacePage>
        }
      />

      <Route
        path="/mission-complete"
        element={
          <WorkspacePage>
            <MissionComplete />
          </WorkspacePage>
        }
      />

      <Route
        path="/mission-review"
        element={
          <WorkspacePage>
            <MissionReview />
          </WorkspacePage>
        }
      />

      <Route
        path="/artwork-reflection"
        element={
          <WorkspacePage>
            <ArtworkReflection />
          </WorkspacePage>
        }
      />

      <Route
        path="/sketchling-insight"
        element={
          <WorkspacePage>
            <SketchlingInsight />
          </WorkspacePage>
        }
      />

      <Route
        path="/artwork-guide"
        element={
          <WorkspacePage>
            <ArtworkGuide />
          </WorkspacePage>
        }
      />

      <Route
        path="/compare-my-drawing"
        element={
          <WorkspacePage>
            <CompareMyDrawing />
          </WorkspacePage>
        }
      />

      {/* Assessment */}
      <Route
        path="/assessment"
        element={
          <WorkspacePage>
            <Assessment />
          </WorkspacePage>
        }
      />

      <Route
        path="/assessment-upload"
        element={
          <WorkspacePage>
            <AssessmentUpload />
          </WorkspacePage>
        }
      />

      <Route
        path="/assessment-result"
        element={
          <WorkspacePage>
            <AssessmentResult />
          </WorkspacePage>
        }
      />

      {/* Artwork and learning tools */}
      <Route
        path="/artwork-journal"
        element={
          <WorkspacePage>
            <ArtworkJournal />
          </WorkspacePage>
        }
      />

      <Route
        path="/subjects"
        element={
          <WorkspacePage>
            <SubjectBreakdown />
          </WorkspacePage>
        }
      />

      <Route
        path="/how-to-use"
        element={
          <WorkspacePage>
            <HowToUse />
          </WorkspacePage>
        }
      />

      {/* Compatibility redirects */}
      <Route
        path="/plan"
        element={<Navigate to="/art-path" replace />}
      />

      <Route
        path="/activity"
        element={<Navigate to="/subjects" replace />}
      />

      {/* Account pages */}
      <Route
        path="/profile"
        element={
          <WorkspacePage>
            <Profile />
          </WorkspacePage>
        }
      />

      <Route
        path="/settings"
        element={
          <WorkspacePage>
            <Settings />
          </WorkspacePage>
        }
      />

      <Route
        path="/notifications"
        element={
          <WorkspacePage>
            <Notifications />
          </WorkspacePage>
        }
      />

      {/* Unknown URLs return to the public landing page */}
      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />
    </Routes>
  );
}
