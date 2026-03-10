interface ElevatorMovementStrategy {
    stops: number[];

    addStop(floor: number): void;
    removeStop(floor: number): void;
    nextStop(): number | null;
}

class normalElevatorMovementStrategy implements ElevatorMovementStrategy {
    stops: number[] = [];

    addStop(floor: number): void {
        this.stops.push(floor);
    }

    removeStop(floor: number): void {
        const index = this.stops.indexOf(floor); 
        if (index !== -1) {
            this.stops.splice(index, 1);
        }
    }

    nextStop(): number | null {
        if (!this.stops) {
            return null;
        }
        const stop = this.stops[0];
        this.stops.shift();
        return stop;
    }
    
}