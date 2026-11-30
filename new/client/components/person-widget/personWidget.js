import { ICONS } from "../../views/app/icons.js";

export class personWidget extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: "open" });

        this.cssPathMain = "assets/vars.css";
        this.cssPathComponent = "components/person-widget/personWidget.css";

    }

    connectedCallback() {
        this.shadowRoot.innerHTML = `
        <link rel="stylesheet" href=${this.cssPathMain}>
        <link rel="stylesheet" href=${this.cssPathComponent}>

        <div id="image"></div>
        <p>
            <slot></slot>
        </p>
        `;
        this.getImg()
    }

    disconnectedCallback() {}

    getImg(){
        let imgSrc = this.getAttribute("img")
        let imagePlaceholder = this.shadowRoot.getElementById("image")

        if(imgSrc){  
            imagePlaceholder.innerHTML = `<img src="${imgSrc}"`          
            return imgSrc
        }else{
            imagePlaceholder.innerHTML = ICONS["USER_IMAGE"]
        }
    }
}
window.customElements.define("person-widget", personWidget)
