
import { textButton } from "../../../components/text-button/textButton.js";

import { PubSub } from "../../../core/store/pubsub.js";
import { store } from "../../../core/store/store.js";
import { EVENTS } from "../../../core/store/events.js";


export class EventEdit extends HTMLElement {

    constructor() {
        super();
        this.attachShadow({ mode: "open" });
        

        //Optional if needed
        this.data = store.getState();

        this.cssPathMain = "../../../assets/vars.css";
        this.cssPathComponent = "../../../components/popups/Event-edit/EventEdit.css";


    }

    async render() {
        const html = await((await fetch("../../../components/popups/Event-edit/draft.html")).text());
        
        this.shadowRoot.innerHTML = `
            <link rel="stylesheet" href="${this.cssPathMain}">
            <link rel="stylesheet" href="${this.cssPathComponent}">

            ${html}
            `;
            //const app = document.querySelector("app-root");
            //console.log(app);
            // const content = app.shadowRoot.getElementById("content");
            // 
            // content.appendChild(document.createElement("event-edit"));

         
            this.shadowRoot.addEventListener("click", (e) =>{
                console.log(e.target);
                this.pub(e)
            })

}

    sub() {

        // PubSub.subscribe(EVENTS.POPUP.OPEN.EDIT_EVENT, () =>{
        //     console.log("ecs");
        //     this.render();
        // },true)
    }
    pub(event){
        console.log(event.target.dataset.event);

        switch(event.target.dataset.event){
            case "submit":
            
            let formData = new FormData(this.shadowRoot.getElementById("event-edit-form"))
            console.log(formData.entries);

            store.setState()
            PubSub.publish(EVENTS.POPUP.CLOSE.EDIT_EVENT, null)
            break

            case "close":
            PubSub.publish(EVENTS.POPUP.CLOSE.EDIT_EVENT, null)
            break
            
        }
        
    }

    connectedCallback() {
        // this.shadowRoot.addEventlistener("click", (e) => {
        //     let type = this.getAttribute("type");
        //     if (type === "create") this.create();
        // });
        this.render()

        this.sub();

    }

    disconnectedCallback() {}

}
window.customElements.define("event-edit", EventEdit)
// const eventEdit = new EventEdit()
