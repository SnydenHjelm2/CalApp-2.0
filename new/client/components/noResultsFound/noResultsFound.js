
export class noResultsFound extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: "open" });

        this.cssPathMain = "assets/vars.css";
        this.cssPathComponent = "";

    }

    connectedCallback() {
        this.shadowRoot.innerHTML = `
        <link rel="stylesheet" href=${this.cssPathMain}>
        <link rel="stylesheet" href=${this.cssPathComponent}>

    `;
    }

    disconnectedCallback() {


    }
}
window.customElements.define("no-results-found", noResultsFound);
