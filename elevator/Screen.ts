export interface Screen {
    display(text: string): any;
}

export class ScreenOne implements Screen {
    display(text: string) {
        console.log('---');
        console.log(text);
        console.log('---');
    }
};