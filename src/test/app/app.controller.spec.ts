import { AppService } from '../../app.service';

describe('AppController', () => {
  let appService: AppService;

  beforeEach(async () => {
    appService = new AppService();
  });

  describe('root', () => {
    it('should return "Panda api home page"', () => {
      return expect(appService.getHomePage()).toBe(
        'Panda customer api home page',
      );
    });
  });
});
