/** S26 มอบตัวเรียบร้อย */
import { content } from "../content.js";
import { h, navigate } from "../lib/dom.js";
import { getCurrentApplicationId } from "../lib/storage.js";
import { getApplication } from "../api/index.js";
import { alert } from "../../components/ui/alert/alert.js";
import { button } from "../../components/ui/button/button.js";
import { resultState } from "../../components/ui/result-state/result-state.js";
import { initLayout } from "../../components/layouts/public-layout/public-layout.js";
import { APPLY_ROUTES, STATUS_ROUTES } from "../apply/steps.js";

const copy = content.status.handoverDone;

initLayout();

function render() {
  document.getElementById("app").append(
    h(
      "div",
      { class: "done-wrap status-result-wrap" },
      resultState({
        title: copy.title,
        children: [
          alert({ type: "success", title: copy.statusTitle, text: copy.statusText, className: "done-box" }),
          h(
            "div",
            { class: "done-actions" },
            button({ text: content.apply.done.downloadPdf, size: "lg", href: APPLY_ROUTES.donePrint }),
            button({ text: content.status.actions.backToStatus, variant: "secondary", size: "lg", href: STATUS_ROUTES.index }),
          ),
        ],
      }),
    ),
  );
}

async function start() {
  const applicationId = getCurrentApplicationId();
  if (!applicationId) {
    navigate(STATUS_ROUTES.index, { replace: true });
    return;
  }
  try {
    const application = await getApplication(applicationId);
    if (application.status !== "handover-done" && !application.agreement) {
      navigate(STATUS_ROUTES.index, { replace: true });
      return;
    }
    render();
  } catch {
    navigate(STATUS_ROUTES.index, { replace: true });
  }
}

start();
