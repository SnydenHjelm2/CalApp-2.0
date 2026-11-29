

//Import PubSub and components needed
//Pathmays may NOT be accurate to all directories. Check pathways when creating components / views
import { textButton } from "../../../components/text-button/textButton.js";
import { personWidget } from "../../../components/person-widget/personWidget.js";
import { PubSub } from "../../../core/store/pubsub.js";
import { store } from "../../../core/store/store.js";
import { EVENTS } from "../../../core/store/events.js";


export class EventCard extends HTMLElement {

    constructor() {
        super();
        this.attachShadow({ mode: "open" });
        this.sub();

        //Optional if needed
        this.data = store.getState();

        this.cssPathMain = "assets/vars.css";
        this.cssPathComponent = "views/app/Event-Card/EventCard.css";


        this.render();
    }

    async render() {
        const html = await((await fetch("views/app/Event-Card/draft.html")).text());
        console.log(html);
        
        this.shadowRoot.innerHTML = `
            <link rel="stylesheet" href=${this.cssPathMain}>
            <link rel="stylesheet" href=${this.cssPathComponent}>

            ${html}
            `;
        
            this.shadowRoot.addEventListener("click", (e) =>{
                console.log(e.target);
                this.pub(e)
            })

}

    sub() {
        PubSub.subscribe(EVENTS.POPUP.OPEN.EVENT, () =>{
            this.render();
        })
    }
    pub(event){
        console.log(event.target.dataset.event);
        if(event.target.dataset.event == "edit-event"){
            PubSub.publish(EVENTS.POPUP.OPEN.EDIT_EVENT, null)
        }
        switch(event.target.dataset.event){
            case "edit-event":
            PubSub.publish(EVENTS.POPUP.OPEN.EDIT_EVENT, null)
            break

            case "cancel-event":
            PubSub.publish(EVENTS.POPUP.OPEN.CANCEL_EVENT, null)
            break

            case "invite-people":
            PubSub.publish(EVENTS.POPUP.OPEN.INVITE_PEOPLE, null)
            break

            case "close":
            PubSub.publish(EVENTS.POPUP.CLOSE.EVENT, null)
            break
            
        }
        
    }

    connectedCallback() {
        // this.shadowRoot.addEventlistener("click", (e) => {
        //     let type = this.getAttribute("type");
        //     if (type === "create") this.create();
        // });
    }

    disconnectedCallback() {}

    pubevent() {
        //Publish appropriate event
        PubSub.publish("event::name");
    }
}
window.customElements.define("event-card", EventCard)
//home-view
