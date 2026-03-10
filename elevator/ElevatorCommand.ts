import type { Elevator } from "./Elevator";

export class ElevatorCommand {
    elevator :Elevator;

    constructor(elevator: Elevator) {
        this.elevator = elevator;
    }
}