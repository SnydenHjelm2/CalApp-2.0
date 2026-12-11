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
        this.classList.add(size);

        this.shadowRoot.innerHTML += `
            <input type="${inputType}">
        `;
    }
}

customElements.define("text-field", TextField);