

//Import PubSub and components needed
//Pathmays may NOT be accurate to all directories. Check pathways when creating components / views
import { PubSub } from "../../../core/store/pubsub.js";
import { store } from "../../../core/store/store.js";
import { EVENTS } from "../../../core/store/events.js";

const POPUP_COMPONENT_TAGS = {               /* eventName "view::cals"  componentTag: "cals-view"    */
    [EVENTS.POPUP.OPEN.EVENT]: "event-card",
    [EVENTS.POPUP.OPEN.EDIT_EVENT]: "event-edit",
    [EVENTS.POPUP.OPEN.CANCEL_EVENT]: "",
    [EVENTS.POPUP.OPEN.INVITE_PEOPLE]: "",
    [EVENTS.POPUP.OPEN.NEW_EVENT]: "",
    [EVENTS.POPUP.OPEN.CAL]: "."
}
export class PopUp extends HTMLElement {

    constructor() {
        super();
        this.attachShadow({ mode: "open" });

        //Optional if needed
        this.data = store.getState();

        this.cssPathMain = "../../assets/vars.css";
        this.cssPathComponent = "../../views/PopUP/PopUp.css";


    }

    openPopUp(eventName,data) {

        console.log("pop!",POPUP_COMPONENT_TAGS[eventName], eventName, data);
        

        let popup = this.shadowRoot.getElementById("pop-up")
        console.log(popup);
        this.style.display = "block"
        let content = document.createElement(`${POPUP_COMPONENT_TAGS[eventName]}`)
        if(data){
            Object.entries(data).forEach(([key, value]) => {
                content.setAttribute(key, value);
            });
        }
        popup.replaceChildren(content)
        
    }

    closePopUp(eventName){
        console.log("pop close!", eventName);

    }


    sub() {
        //EVENTS
        //  POPUP: {
            //     OPEN: {
            //         EVENT: "popup::open::event",
            //         EDIT_EVENT: "popup::open::editevent",
            //         CANCEL_EVENT: "popup::open::cancelevent",
            //         INVITE_PEOPLE: "popup::open::invitetoevent",
            //         NEW_EVENT: "popup::open::newevent",
            //         CAL: "popup::open::cal"
            //     },
        Object.values(EVENTS.POPUP.OPEN).forEach((eventName) => {
            console.log(eventName);
            PubSub.subscribe(eventName, (data)=>{
                this.openPopUp(eventName, data)
            })
            
        })

        Object.values(EVENTS.POPUP.CLOSE).forEach((eventName) => {
            console.log(eventName);
            PubSub.subscribe(eventName, ()=>{
                this.closePopUp(eventName)
            })
            
        })

    }
    pub(event){
        console.log(event.target.dataset.event);

        switch(event.target.dataset.event){
            case "edit-event":
            PubSub.publish(EVENTS.POPUP.OPEN.EDIT_EVENT, null, true)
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
        this.shadowRoot.innerHTML = `
        <link rel="stylesheet" href="${this.cssPathMain}">
        <link rel="stylesheet" href="${this.cssPathComponent}">

        
        <div id="pop-up">
        </div>

        `;

        this.sub();

    }

    disconnectedCallback() {}

}
window.customElements.define("pop-up", PopUp)
//window.customElements.define("home-view", PopUp)
// const PopUp = new PopUp()

