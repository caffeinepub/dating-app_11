import AccessControl "authorization/access-control";
import Map "mo:core/Map";
import Time "mo:core/Time";
import List "mo:core/List";
import Array "mo:core/Array";
import Text "mo:core/Text";
import Types "mo:core/Types";
import Set "mo:core/Set";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import MixinStorage "blob-storage/Mixin";
import Storage "blob-storage/Storage";

actor {
  // Add blob storage functionality
  include MixinStorage();

  // Profile Data Structures
  public type UserProfile = {
    id : Principal;
    bio : Text;
    age : Nat;
    interests : [Text];
    photoIds : [Storage.ExternalBlob];
    matches : [Principal];
  };

  // Immutable profile details (excluding photos)
  type ProfileDetails = {
    bio : Text;
    age : Nat;
    interests : [Text];
  };

  type Message = {
    sender : Principal;
    recipient : Principal;
    content : Text;
    timestamp : Time.Time;
  };

  // Storage mappings
  let profiles = Map.empty<Principal, UserProfile>();
  let messages = Map.empty<Text, List.List<Message>>(); // conversationId to messages

  // Helper to get conversation ID in sorted order
  func getConversationId(user1 : Principal, user2 : Principal) : Text {
    let id1 = user1.toText();
    let id2 = user2.toText();
    if (id1 < id2) { id1 # "-" # id2 } else { id2 # "-" # id1 };
  };

  // Helper to check if two users are matched
  func areMatched(user1 : Principal, user2 : Principal) : Bool {
    switch (profiles.get(user1)) {
      case (?profile1) {
        switch (profiles.get(user2)) {
          case (?profile2) {
            let user1HasUser2 = profile1.matches.find(func(p) { p == user2 });
            let user2HasUser1 = profile2.matches.find(func(p) { p == user1 });
            switch (user1HasUser2, user2HasUser1) {
              case (?_, ?_) { true };
              case _ { false };
            };
          };
          case (null) { false };
        };
      };
      case (null) { false };
    };
  };

  // Access Control State
  let accessControlState = AccessControl.initState();

  // Access Control Functions
  public shared ({ caller }) func initializeAccessControl() : async () {
    AccessControl.initialize(accessControlState, caller);
  };

  public shared ({ caller }) func assignCallerUserRole(user : Principal, role : AccessControl.UserRole) : async () {
    AccessControl.assignRole(accessControlState, caller, user, role);
  };

  public query ({ caller }) func getCallerUserRole() : async AccessControl.UserRole {
    AccessControl.getUserRole(accessControlState, caller);
  };

  public query ({ caller }) func isCallerAdmin() : async Bool {
    AccessControl.isAdmin(accessControlState, caller);
  };

  // Required Profile Management Functions
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    profiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };

    // Users can view their own profile or profiles of others (for matching)
    // Admins can view any profile
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      // Regular users can view other profiles for matching purposes
      // This is allowed in dating apps
    };

    profiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };

    // Ensure the profile ID matches the caller
    if (profile.id != caller) {
      Runtime.trap("Unauthorized: Cannot save profile for another user");
    };

    profiles.add(caller, profile);
  };

  // CRUD Functions (except for photos)
  public shared ({ caller }) func createOrUpdateProfile(details : ProfileDetails) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create or update profiles");
    };

    // Get existing profile to preserve matches and photos
    let existingProfile = profiles.get(caller);
    let existingMatches = switch (existingProfile) {
      case (?profile) { profile.matches };
      case (null) { [] };
    };
    let existingPhotos = switch (existingProfile) {
      case (?profile) { profile.photoIds };
      case (null) { [] };
    };

    let newProfile : UserProfile = {
      id = caller;
      bio = details.bio;
      age = details.age;
      interests = details.interests;
      photoIds = existingPhotos;
      matches = existingMatches;
    };
    profiles.add(caller, newProfile);
  };

  public query ({ caller }) func getProfile(user : Principal) : async UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };

    switch (profiles.get(user)) {
      case (?profile) { profile };
      case (null) { Runtime.trap("PROFILE_NOT_FOUND") };
    };
  };

  public shared ({ caller }) func likeProfile(target : Principal) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can like profiles");
    };

    if (caller == target) {
      Runtime.trap("Cannot like your own profile");
    };

    let callerProfile = switch (profiles.get(caller)) {
      case (?profile) { profile };
      case (null) { Runtime.trap("CALLER_PROFILE_NOT_FOUND") };
    };

    let targetProfile = switch (profiles.get(target)) {
      case (?profile) { profile };
      case (null) { Runtime.trap("TARGET_PROFILE_NOT_FOUND") };
    };

    // Check if already liked
    let alreadyLiked = callerProfile.matches.find(func(p) { p == target });
    switch (alreadyLiked) {
      case (?_) { Runtime.trap("Already liked this profile") };
      case (null) {};
    };

    // Check for match (if target already liked caller)
    let targetLikedCaller = targetProfile.matches.find(func(p) { p == caller });
    let isMatch = switch (targetLikedCaller) {
      case (?_) { true };
      case (null) { false };
    };

    // Update caller's matches
    let newCallerMatches = callerProfile.matches.concat([target]);
    let updatedCaller = { callerProfile with matches = newCallerMatches };
    profiles.add(caller, updatedCaller);

    isMatch;
  };

  public shared ({ caller }) func sendMessage(recipient : Principal, content : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can send messages");
    };

    if (caller == recipient) {
      Runtime.trap("Cannot send message to yourself");
    };

    // Verify recipient exists
    switch (profiles.get(recipient)) {
      case (null) { Runtime.trap("RECIPIENT_PROFILE_NOT_FOUND") };
      case (?_) {};
    };

    // Verify users are matched (both must have liked each other)
    if (not areMatched(caller, recipient)) {
      Runtime.trap("Unauthorized: Can only message matched users");
    };

    let newMessage : Message = {
      sender = caller;
      recipient;
      content;
      timestamp = Time.now();
    };

    let conversationId = getConversationId(caller, recipient);
    let existingMessages = switch (messages.get(conversationId)) {
      case (?msgs) { msgs };
      case (null) { List.empty<Message>() };
    };

    existingMessages.add(newMessage);
    messages.add(conversationId, existingMessages);
  };

  public query ({ caller }) func getConversations() : async [(Principal, [Message])] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view conversations");
    };

    let userConversations = List.empty<(Principal, [Message])>();

    // Get caller's profile to find matches
    switch (profiles.get(caller)) {
      case (?callerProfile) {
        for (matchedUser in callerProfile.matches.vals()) {
          // Only include conversations where both users have matched
          if (areMatched(caller, matchedUser)) {
            let conversationId = getConversationId(caller, matchedUser);
            switch (messages.get(conversationId)) {
              case (?msgs) {
                userConversations.add((matchedUser, msgs.toArray()));
              };
              case (null) {
                // Include matched users even if no messages yet
                userConversations.add((matchedUser, []));
              };
            };
          };
        };
      };
      case (null) {};
    };

    userConversations.toArray();
  };

  // Search (array output)
  public query ({ caller }) func searchUserProfiles(searchTerm : Text) : async [UserProfile] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can search profiles");
    };

    let filteredProfiles = List.empty<UserProfile>();
    let emptyText = "";

    for (profile in profiles.values()) {
      // Don't include caller's own profile in search results
      if (profile.id != caller) {
        let interestsString = profile.interests.foldLeft(
          "",
          func(acc, interest) { acc # interest }
        );

        if (
          profile.bio.contains(#text searchTerm) or
          interestsString.contains(#text searchTerm)
        ) {
          filteredProfiles.add(profile);
        };
      };
    };
    filteredProfiles.toArray();
  };

  // Get all matches for the caller
  public query ({ caller }) func getMatches() : async [UserProfile] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view matches");
    };

    switch (profiles.get(caller)) {
      case (?callerProfile) {
        let matchedProfiles = List.empty<UserProfile>();
        for (matchedUserId in callerProfile.matches.vals()) {
          // Only include mutual matches
          if (areMatched(caller, matchedUserId)) {
            switch (profiles.get(matchedUserId)) {
              case (?matchedProfile) {
                matchedProfiles.add(matchedProfile);
              };
              case (null) {};
            };
          };
        };
        matchedProfiles.toArray();
      };
      case (null) { [] };
    };
  };
};
