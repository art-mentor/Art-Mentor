
import { useNavigate } from "react-router-dom";
import "./BackButton.css";

export default function BackButton() {
  const navigate = useNavigate();

  function goBack() {
    navigate("/dashboard", { replace: true });
  }

  return (
    <button
      type="button"
      className="am-feature-back"
      onClick={goBack}
    >
      <span aria-hidden="true">←</span>
      <span>Back</span>
    </button>
  );
}
