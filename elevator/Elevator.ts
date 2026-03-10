import { Screen } from "./Screen";
import { ElevatorState } from "./ElevatorState";

export class Elevator {
    screens = new Map<Screen, number>();
    currentState: string = ElevatorState.IDLE;
    movementStrategy: ElevatorMovementStrategy = new normalElevatorMovementStrategy();
    currentFloor: number = 0;
    totalFloors: number = 10;

    addScreen(screen: Screen): void {
        this.screens.set(screen, 1);
    }

    move(): void {
        if (this.movementStrategy.nextStop() === null) {
            this.currentState = ElevatorState.IDLE;
            return;
        }
        const nextStop = this.movementStrategy.nextStop();
        if (this.currentFloor > nextStop!) {
            this.currentState = ElevatorState.DOWN;
            while (this.currentFloor !== nextStop) {
                this.currentFloor--;
                console.log(this.currentFloor);
            }
            console.log('reached');
        } else {
            this.currentState = ElevatorState.UP;
            while (this.currentFloor !== nextStop) {
                this.currentFloor++;
                console.log(this.currentFloor);
            }
            console.log('Reached');
        }

    }
}