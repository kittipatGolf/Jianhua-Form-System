/** S20–S21 ค้นหาและแสดงสถานะใบสมัครในหน้าเดียว */
import { USE_MOCK } from "../config.js";
import { content } from "../content.js";
import { h, navigate, replace } from "../lib/dom.js";
import { setCurrentApplicationId } from "../lib/storage.js";
import { messages } from "../messages.js";
import { errorMessage, findApplications, seedStatusApplications } from "../api/index.js";
import { alert } from "../../components/ui/alert/alert.js";
import { button, updateButton } from "../../components/ui/button/button.js";
import { createInput } from "../../components/ui/input/input.js";
import { statusSteps } from "../../components/ui/status-steps/status-steps.js";
import { field } from "../../components/form/field/field.js";
import { initLayout } from "../../components/layouts/public-layout/public-layout.js";
import { applicationStatusFrame } from "../apply/status.js";
import { APPLY_ROUTES, STATUS_ROUTES } from "../apply/steps.js";

const { actions, search } = content.status;
const slot = document.getElementById("app");
const query = { firstName: "", lastName: "" };
let selectedApplication = null;
let searching = false;

initLayout();

const cardFooter = (back, action) =>
  h(
    "div",
    { class: "status-card__footer" },
    back,
    action && h("div", { class: "status-card__action" }, action),
  );

function searchField({ name, label, placeholder }) {
  let built;
  built = field({
    id: `status-${name}`,
    label,
    required: true,
    control: ({ id, describedBy, ariaRequired }) =>
      createInput({
        id,
        value: query[name],
        placeholder,
        autoComplete: name === "firstName" ? "given-name" : "family-name",
        ariaRequired,
        describedBy,
        onInput: (value) => {
          query[name] = value;
          if (value.trim()) built.setError("");
        },
      }),
  });
  return built;
}

function latestApplication(applications) {
  return [...applications].sort((a, b) => {
    const aTime = Date.parse(a.createdAt) || 0;
    const bTime = Date.parse(b.createdAt) || 0;
    return bTime - aTime;
  })[0];
}

function renderSearch({ notFound = false, requestError = "" } = {}) {
  selectedApplication = null;
  const firstName = searchField({ name: "firstName", label: search.firstNameLabel, placeholder: search.firstNamePlaceholder });
  const lastName = searchField({ name: "lastName", label: search.lastNameLabel, placeholder: search.lastNamePlaceholder });
  const submit = button({ text: actions.search, size: "lg", iconLeft: "search", type: "submit" });
  const form = h(
    "form",
    { class: "status-card", novalidate: true, "aria-labelledby": "status-search-title" },
    h(
      "div",
      { class: "status-card__heading" },
      h("h2", { id: "status-search-title", class: "t-h3 c-text" }, search.title),
      h("p", { class: "t-secondary c-muted" }, search.description),
    ),
    notFound &&
      alert({ type: "warning", title: search.notFoundTitle, text: search.notFoundText(content.site.contactPhone) }),
    requestError && alert({ type: "error", text: requestError }),
    h("div", { class: "status-fields" }, firstName.el, lastName.el),
    cardFooter(
      button({ text: actions.home, variant: "secondary", size: "lg", iconLeft: "arrow-left", href: "/" }),
      submit,
    ),
  );

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (searching) return;
    const first = query.firstName.trim();
    const last = query.lastName.trim();
    firstName.setError(first ? "" : messages.required);
    lastName.setError(last ? "" : messages.required);
    if (!first || !last) {
      (first ? lastName : firstName).control.focusEl?.focus();
      return;
    }

    query.firstName = first;
    query.lastName = last;
    searching = true;
    updateButton(submit, { loading: true });
    try {
      const applications = await findApplications(query);
      const application = latestApplication(applications);
      if (application) {
        selectedApplication = application;
        renderResult(application);
      } else {
        renderSearch({ notFound: true });
      }
    } catch (error) {
      renderSearch({ requestError: errorMessage(error) });
    } finally {
      searching = false;
    }
  });

  replace(slot, h("div", { class: "status-wrap" }, form));
}

function runAction(type) {
  if (!selectedApplication) return;
  setCurrentApplicationId(selectedApplication.id);
  if (type === "payment") {
    navigate(STATUS_ROUTES.payment);
  } else if (type === "agreement") {
    navigate(APPLY_ROUTES.agreement);
  } else if (type === "print") {
    navigate(APPLY_ROUTES.donePrint);
  }
}

function renderResult(application) {
  const frame = applicationStatusFrame(application);
  const action = frame.action
    ? button({ text: frame.action.text, size: "lg", onClick: () => runAction(frame.action.type) })
    : null;
  const card = h(
    "section",
    { class: "status-card", "aria-labelledby": "status-student-name", dataset: { frame: frame.frame } },
    h("h2", { id: "status-student-name", class: "t-h3 c-text" }, frame.studentName),
    statusSteps({ items: frame.items }),
    frame.alert && alert(frame.alert),
    cardFooter(
      button({
        text: actions.back,
        variant: "secondary",
        size: "lg",
        iconLeft: "arrow-left",
        onClick: () => renderSearch(),
      }),
      action,
    ),
  );
  replace(slot, h("div", { class: "status-wrap" }, card));
}

renderSearch();

if (USE_MOCK) {
  window.seedStatusApplications = async () => {
    const cases = await seedStatusApplications();
    console.table(cases);
    return cases;
  };
}
