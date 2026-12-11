

//Import PubSub and components needed
//Pathmays may NOT be accurate to all directories. Check pathways when creating components / views
import { PubSub } from "../../../core/store/pubsub.js";
import { store } from "../../../core/store/store.js";
import { EVENTS } from "../../../core/store/events.js";

const POPUP_COMPONENT_TAGS = {
    [EVENTS.POPUP.OPEN.EVENT]: "event-card",
    [EVENTS.POPUP.OPEN.EDIT_EVENT]: "event-edit",
    [EVENTS.POPUP.OPEN.CANCEL_EVENT]: "",
    [EVENTS.POPUP.OPEN.INVITE_PEOPLE]: "",
    [EVENTS.POPUP.OPEN.NEW_EVENT]: "",
    [EVENTS.POPUP.OPEN.CAL]: "."
}
export const PopUp = {

    openPopUp(eventName,data) {
        console.log("pop open!",POPUP_COMPONENT_TAGS[eventName], eventName, data);
        let app = document.querySelector("app-root").shadowRoot
        
        let popup = app.getElementById("pop-up")

        if (!popup) {
            popup = document.createElement("div");
            popup.setAttribute("id", "pop-up");
            app.appendChild(popup);
        }


        let popCard = document.createElement(`${POPUP_COMPONENT_TAGS[eventName]}`)
        if(data){
            console.log(data);
            
            Object.entries(data).forEach(([key, value]) => {
                popCard.setAttribute(key, value);
            });
        }
        popup.replaceChildren(popCard)
        
    },

    closePopUp(eventName){
        console.log("pop close!", eventName);
        let app = document.querySelector("app-root").shadowRoot
        
        let popup = app.getElementById("pop-up")

        if (popup) {
            popup.remove();
        }

    },


    subscriptions() {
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

    },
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
        
    },


}
PopUp.subscriptions()
// window.customElements.define("pop-up", PopUp)
//window.customElements.define("home-view", PopUp)
// const PopUp = new PopUp()

