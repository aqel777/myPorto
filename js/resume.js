(function($) {
  "use strict"; // Start of use strict

  // Smooth scrolling using jQuery easing
  $('a.js-scroll-trigger[href*="#"]:not([href="#"])').click(function() {
    if (location.pathname.replace(/^\//, '') == this.pathname.replace(/^\//, '') && location.hostname == this.hostname) {
      var target = $(this.hash);
      target = target.length ? target : $('[name=' + this.hash.slice(1) + ']');
      if (target.length) {
        $('html, body').animate({
          scrollTop: (target.offset().top)
        }, 1000, "easeInOutExpo");
        return false;
      }
    }
  });

  // Closes responsive menu when a scroll trigger link is clicked
  $('.js-scroll-trigger').click(function() {
    $('.navbar-collapse').collapse('hide');
  });

  // Activate scrollspy to add active class to navbar items on scroll
  $('body').scrollspy({
    target: '#sideNav'
  });

  var projectModal = $('#projectModal');
  var projectsContainer = $('.projects-container');
  var projectCards = projectsContainer.find('.project-card');
  var currentProjectIndex = -1;

  function renderDesignProcess(processText) {
    var processContent = projectModal.find('#projectModalProcess');
    var processPoints = [];
    var currentPoint = null;
    var normalizedProcessText = processText.replace(/\s+(?=\d+\.\s+[A-Z])/g, '\n');

    $.each(normalizedProcessText.split(/\r?\n/), function(_, line) {
      var pointTitle = line.trim().match(/^\d+\.\s+(.+)$/);

      if (pointTitle) {
        currentPoint = {
          title: pointTitle[1],
          description: []
        };
        processPoints.push(currentPoint);
      } else if (currentPoint && line.trim()) {
        currentPoint.description.push(line.trim());
      }
    });

    if (!processPoints.length) {
      processContent.text(processText);
      return;
    }

    var processList = $('<ol class="project-process-list"></ol>');
    $.each(processPoints, function(_, point) {
      var listItem = $('<li></li>');
      listItem.append($('<strong></strong>').text(point.title));

      if (point.description.length) {
        listItem.append($('<p></p>').text(point.description.join(' ')));
      }

      processList.append(listItem);
    });

    processContent.empty().append(processList);
  }

  function appendParagraphs(container, text) {
    $.each(text.trim().split(/\n\s*\n|\n/), function(_, paragraph) {
      if (paragraph.trim()) {
        container.append($('<p></p>').text(paragraph.trim()));
      }
    });
  }

  function renderProjectBackground(backgroundText) {
    var backgroundContent = projectModal.find('#projectModalBackground').empty();
    var normalizedBackgroundText = backgroundText.replace(/\bObjective(?=The (?:primary )?objective)/i, 'Objective ');
    var objectiveMatch = /\bThe (?:primary )?objective of this project\b/i.exec(normalizedBackgroundText);

    if (!objectiveMatch) {
      appendParagraphs(backgroundContent, normalizedBackgroundText);
      return;
    }

    var objectiveStart = objectiveMatch.index;
    var introduction = normalizedBackgroundText.substring(0, objectiveStart).replace(/\bObjective\s*$/i, '').trim();
    var objectiveText = normalizedBackgroundText.substring(objectiveStart).trim();
    var objectivesLead = /Specifically,\s*the\s+(?:project|system)\s+aimed\s+to:\s*/i;
    var objectivesMatch = objectivesLead.exec(objectiveText);

    appendParagraphs(backgroundContent, introduction);

    var objectiveDescription = objectivesMatch
      ? objectiveText.substring(0, objectivesMatch.index).trim()
      : objectiveText;
    var objectiveParagraph = $('<p></p>');
    objectiveParagraph.append($('<strong></strong>').text('Objective: '));
    objectiveParagraph.append($('<span></span>').text(objectiveDescription));
    backgroundContent.append(objectiveParagraph);

    if (objectivesMatch) {
      var objectives = objectiveText.substring(objectivesMatch.index + objectivesMatch[0].length).trim();
      var normalizedObjectives = objectives.replace(/\.(?=[A-Z])/g, '.\n');
      var objectiveItems = normalizedObjectives.split(/\r?\n\s*|\n/);
      var objectiveList = $('<ul class="project-detail-list"></ul>');

      $.each(objectiveItems, function(_, objective) {
        if (objective.trim()) {
          objectiveList.append($('<li></li>').text(objective.trim()));
        }
      });

      if (objectiveList.children().length) {
        backgroundContent.append($('<p class="project-objectives-label"></p>').text('Key objectives:'));
        backgroundContent.append(objectiveList);
      }
    }
  }

  function renderSkillDevelopment(skillText) {
    var skillContent = projectModal.find('#projectModalSkills').empty();
    var skillBlocks = skillText.trim().split(/\n\s*\n/);
    var skillPoints = [];
    var hasSkillPoints = skillBlocks.length > 1;

    $.each(skillBlocks, function(_, block) {
      var separator = block.indexOf(':');
      if (separator <= 0) {
        hasSkillPoints = false;
        return false;
      }

      skillPoints.push({
        title: block.substring(0, separator).trim(),
        description: block.substring(separator + 1).trim()
      });
    });

    if (!hasSkillPoints) {
      appendParagraphs(skillContent, skillText);
      return;
    }

    var skillList = $('<ul class="project-detail-list project-skill-list"></ul>');
    $.each(skillPoints, function(_, point) {
      var listItem = $('<li></li>');
      listItem.append($('<strong></strong>').text(point.title));
      listItem.append($('<p></p>').text(point.description));
      skillList.append(listItem);
    });
    skillContent.append(skillList);
  }

  function getMediaSources(value) {
    return (value || '').split('|').filter(function(source) {
      return source.trim();
    });
  }

  function renderProjectImages(container, sources, title, sectionName) {
    container.empty();

    $.each(sources, function(imageIndex, source) {
      container.append($('<img>')
        .attr('src', source.trim())
        .attr('alt', title + ' ' + sectionName + ' image ' + (imageIndex + 1))
        .attr('loading', 'lazy'));
    });
  }

  function getVideoTitle(source) {
    var fileName = source.split('/').pop().split('?')[0];
    return decodeURIComponent(fileName.replace(/\.[^.]+$/, '')).replace(/[_-]+/g, ' ');
  }

  function showProjectAt(index) {
    if (index < 0 || index >= projectCards.length) {
      return;
    }

    var card = projectCards.eq(index);
    var title = card.find('.project-info h3').text().trim();
    var image = card.find('.project-image img');
    var processImages = getMediaSources(card.attr('data-process-images'));
    var skillImages = getMediaSources(card.attr('data-skill-images'));
    var processImage = card.attr('data-process-image');
    var videoSources = getMediaSources(card.attr('data-video-srcs'));
    var videoContainer = projectModal.find('.project-modal-video-container');
    var videos = projectModal.find('.project-modal-videos');

    currentProjectIndex = index;
    videos.find('video').each(function() {
      this.pause();
      this.removeAttribute('src');
      this.load();
    });
    videos.empty();

    projectModal.find('#projectModalLabel').text(title);
    renderProjectBackground(card.attr('data-background'));
    renderDesignProcess(card.attr('data-design-process'));
    renderSkillDevelopment(card.attr('data-skill-development'));
    projectModal.find('.project-modal-image')
      .attr('src', image.attr('src'))
      .attr('alt', title);

    if (processImage && $.inArray(processImage, processImages) === -1) {
      processImages.unshift(processImage);
    }

    renderProjectImages(projectModal.find('.project-process-images'), processImages, title, 'design process');
    renderProjectImages(projectModal.find('.project-skills-images'), skillImages, title, 'skill development');
    projectModal.find('.project-process-media').prop('hidden', processImages.length === 0);
    projectModal.find('.project-skills-media').prop('hidden', skillImages.length === 0);
    projectModal.find('.project-detail-skills').toggleClass('has-skill-media', skillImages.length > 0);

    if (processImages.length) {
      projectModal.find('.project-detail-process').addClass('has-process-media');
    } else {
      projectModal.find('.project-detail-process').removeClass('has-process-media');
    }

    if (!videoSources.length && card.attr('data-video-src')) {
      videoSources.push(card.attr('data-video-src'));
    }

    $.each(videoSources, function(videoIndex, source) {
      var video = $('<video class="project-modal-video" controls playsinline preload="metadata"></video>')
        .attr('src', source.trim())
        .attr('aria-label', title + ' video ' + (videoIndex + 1));
      var videoItem = $('<figure class="project-modal-video-item"></figure>');
      videoItem.append(video);
      videoItem.append($('<figcaption></figcaption>').text(getVideoTitle(source.trim())));
      videos.append(videoItem);
    });
    videoContainer.prop('hidden', videoSources.length === 0);

    projectModal.find('.project-modal-position').text('Project ' + (index + 1) + ' of ' + projectCards.length);
    projectModal.find('.project-modal-back').prop('disabled', index === 0);
    projectModal.find('.project-modal-next').prop('disabled', index === projectCards.length - 1);
    projectModal.find('.project-modal-body').scrollTop(0);
    projectModal.modal('show');
  }

  projectsContainer.on('click', 'a', function(event) {
    event.preventDefault();
    showProjectAt(projectCards.index($(this).find('.project-card')));
  });

  projectsContainer.on('click', '.project-card[role="button"]', function() {
    showProjectAt(projectCards.index(this));
  });

  projectsContainer.on('keydown', '.project-card[role="button"]', function(event) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      showProjectAt(projectCards.index(this));
    }
  });

  projectModal.find('.project-modal-back').on('click', function() {
    showProjectAt(currentProjectIndex - 1);
  });

  projectModal.find('.project-modal-next').on('click', function() {
    showProjectAt(currentProjectIndex + 1);
  });

  projectModal.on('hide.bs.modal', function() {
    projectModal.find('.project-modal-video').each(function() {
      this.pause();
    });
  });

})(jQuery); // End of use strict
