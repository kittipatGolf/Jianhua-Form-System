/** S25 ส่งหลักฐานการชำระเงินแล้ว */
import { content } from "../content.js";
import { h, navigate } from "../lib/dom.js";
import { getCurrentApplicationId } from "../lib/storage.js";
import { getApplication } from "../api/index.js";
import { alert } from "../../components/ui/alert/alert.js";
import { button } from "../../components/ui/button/button.js";
import { resultState } from "../../components/ui/result-state/result-state.js";
import { initLayout } from "../../components/layouts/public-layout/public-layout.js";
import { STATUS_ROUTES } from "../apply/steps.js";

const copy = content.status.slipSent;

initLayout();

function render() {
  const statusText = copy.statusText.flatMap((line, index) => (index ? [h("br"), line] : [line]));
  document.getElementById("app").append(
    h(
      "div",
      { class: "done-wrap status-result-wrap" },
      resultState({
        title: copy.title,
        children: [
          alert({ type: "info", title: copy.statusTitle, text: statusText, className: "done-box" }),
          h(
            "div",
            { class: "done-actions" },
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
    if (application.status !== "slip-pending" || !application.slip) {
      navigate(STATUS_ROUTES.index, { replace: true });
      return;
    }
    render();
  } catch {
    navigate(STATUS_ROUTES.index, { replace: true });
  }
}

start();
