export class eventModalView {
    #modal;
    #form;
    #sub;
    #error;
    #onSubmit;
    #onCancel;

    constructor(modalEl, { onSubmit, onCancel }) {
        this.#modal = modalEl;
        this.#onCancel = onCancel;
        this.#onSubmit = onSubmit;

        const form = modalEl.querySelector("#eventForm");
        const sub = modalEl.querySelector("#eventModalSub");
        const err = modalEl.querySelector("#eventFormError");

        if (!form || !sub || !err) throw new Error("Modal markup incomplet");

        this.#form = form;
        this.#sub = sub;
        this.#error = err;

        modalEl.querySelectorAll("[data-close-modal]").forEach((el) => {
            el.addEventListener("click", () => this.#onCancel())
        });

        this.#form.addEventListener("submit", (e) => {
            e.preventDefault();
            const data = new FormData(this.#form);
            const values = {
                title: String(data.get("title") ?? "").trim(),
                startDate: String(data.get("startDate") ?? ""),
                endDate: String(data.get("endDate") ?? "")
            };
            this.#onSubmit(values);
        })
    }

    open(coords) {
        const today = new Date().toISOString().slice(0, 10);
        const startInput = this.#form.querySelector("input[name='startDate']");
        const endInput = this.#form.querySelector("input[name='endDate']");

        if (startInput && !startInput.value) startInput.value = today;
        if (startInput && !endInput.value) endInput.value = today;

        this.#sub.textContent = `lng ${coords.lng.toFixed(5)} . lat ${coords.lat.toFixed(5)}`
        this.#modal.classList.remove("hidden");

        const titleInput = this.#form.querySelector("input[name='title]");

        titleInput?.focus();

    }

    close({ reset = false } = {}) {
        this.#modal.classList.add("hidden");
        this.setError("");
        if (reset) this.#form.reset();
    }

    setError(msg) {
        if (!msg) {
            this.#error.classList.add("hidden");
            this.#error.textContext = "";
            return;
        }

        this.#error.classList.remove("hidden");
        this.#error.textContext = msg;

    }


}