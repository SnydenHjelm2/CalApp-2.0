export class TextField extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({mode: "open"});

        this.render(this.getAttribute("size"), 
            this.getAttribute("inputType"),
            this.getAttribute("placeholder"));
    }

    render(size, inputType, placeholder) {
        this.shadowRoot.innerHTML += `<link rel="stylesheet" href="/components/text-field/TextField.css">`;
        if (size === null) size = "small";
        if (inputType === null) inputType = "text";

        this.shadowRoot.innerHTML += `
            <input type="${inputType}">
        `;
        this.shadowRoot.querySelector("input").classList.add(size);
        if (placeholder) this.shadowRoot.querySelector("input").setAttribute("placeholder", placeholder);
    }
}

customElements.define("text-field", TextField);