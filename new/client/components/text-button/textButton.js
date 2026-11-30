
export class textButton extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: "open" });

        this.cssPathMain = "assets/vars.css";
        this.cssPathComponent = "components/text-button/textButton.css";

    }

    connectedCallback() {
        this.shadowRoot.innerHTML = `
        <link rel="stylesheet" href=${this.cssPathMain}>
        <link rel="stylesheet" href=${this.cssPathComponent}>

        <button><slot></slot></button>
    `;
    }

    disconnectedCallback() {
        

    }
}
window.customElements.define("text-button", textButton)
